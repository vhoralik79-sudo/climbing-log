import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { db } from '../../db/db';
import { addAscent, deleteAscent, getLastAscent, updateAscent } from '../../db/ascents';
import { getActiveSession } from '../../db/sessions';
import { getSettings } from '../../db/settings';
import ui from '../../ui/ui.module.css';
import { AscentForm } from './AscentForm';
import { editDraft, newDraft, type Draft } from './draft';

function toInput(draft: Draft) {
  return {
    type: draft.type,
    gradeScale: draft.scale,
    gradeLabel: draft.label,
    style: draft.style,
    attempts: draft.attempts,
    routeName: draft.routeName,
    note: draft.note,
  };
}

export function LogPage() {
  const [params] = useSearchParams();
  const editId = params.get('upravit');
  const navigate = useNavigate();

  const data = useLiveQuery(async () => {
    const [settings, active, last, editing] = await Promise.all([
      getSettings(),
      getActiveSession(),
      getLastAscent(),
      editId ? db.ascents.get(editId) : undefined,
    ]);
    return { settings, active, last, editing };
  }, [editId]);

  // Return to the list the edit was opened from (Today or History).
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';
  const goBack = () => navigate(from);

  return (
    <section>
      <h1>{editId ? 'Upravit výstup' : 'Zápis'}</h1>
      {data && renderBody()}
    </section>
  );

  function renderBody() {
    if (!data) return null;
    const { settings, active, last, editing } = data;

    if (editId) {
      if (!editing) return <p>Výstup nebyl nalezen.</p>;
      return (
        <AscentForm
          key={editing.id}
          settings={settings}
          initial={editDraft(editing)}
          submitLabel="Uložit změny"
          onSubmit={async (draft) => {
            await updateAscent(editing.id, toInput(draft));
            goBack();
          }}
          onDelete={async () => {
            if (!window.confirm('Smazat tento výstup?')) return;
            await deleteAscent(editing.id);
            goBack();
          }}
        />
      );
    }

    if (!active) {
      return (
        <div>
          <p>Nejdřív začni session, ať víme, kde lezeš.</p>
          <Link to="/" className={`${ui.button} ${ui.primary} ${ui.linkButton}`}>
            Začít session
          </Link>
        </div>
      );
    }

    return (
      <AscentForm
        key="new"
        settings={settings}
        initial={newDraft(settings, last)}
        submitLabel="Uložit"
        onSubmit={async (draft) => {
          await addAscent({ sessionId: active.id, ...toInput(draft) });
          goBack();
        }}
      />
    );
  }
}
