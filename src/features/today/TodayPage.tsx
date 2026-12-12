import { useLiveQuery } from 'dexie-react-hooks';
import { addAscent, getLastAscent, listAscents } from '../../db/ascents';
import { listPlaces } from '../../db/places';
import { endSession, getActiveSession } from '../../db/sessions';
import { ActiveSession } from './ActiveSession';
import { StartSession } from './StartSession';

async function loadToday() {
  const [active, places, last] = await Promise.all([
    getActiveSession(),
    listPlaces(),
    getLastAscent(),
  ]);
  const ascents = active ? await listAscents(active.id) : [];
  return { active, places, last, ascents };
}

export function TodayPage() {
  const data = useLiveQuery(loadToday);

  return (
    <section>
      <h1>Dnes</h1>
      {data &&
        (data.active ? (
          <ActiveSession
            session={data.active}
            place={data.places.find((p) => p.id === data.active?.placeId)}
            ascents={data.ascents}
            last={data.last}
            onRepeat={async (last) => {
              const { type, gradeScale, gradeLabel, style, attempts, routeName } = last;
              await addAscent({
                sessionId: data.active!.id,
                type,
                gradeScale,
                gradeLabel,
                style,
                attempts,
                routeName,
              });
            }}
            onEnd={async () => {
              if (window.confirm('Ukončit session?')) await endSession(data.active!.id);
            }}
          />
        ) : (
          <StartSession places={data.places} />
        ))}
    </section>
  );
}
