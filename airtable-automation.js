/* ============================================================
   FILET DE SÉCURITÉ — rotation du Status
   ------------------------------------------------------------
   À coller dans une automatisation Airtable de la base
   « Suivi Forme & Physique » (appOkpaNdhmmEVcwp) :

     1. Automations → Create automation
     2. Nom : « Filet — rotation du Status »
     3. Trigger : "At scheduled time" → Daily, 22:30, Europe/Paris
     4. Action : "Run script" → coller ce fichier
     5. Test, puis activer (toggle en haut à droite)

   Ce que ça fait : chaque soir, si une séance a été loggée dans les
   dernières 24 h SANS que le Status ait tourné, il bascule la séance
   faite en « Complétée » et la suivante en « Prochaine ».

   Si l'app a déjà fait la bascule (le cas normal), le script ne trouve
   rien à faire et s'arrête. Il est idempotent : le relancer ne casse rien.
   ============================================================ */

const wp = base.getTable('Weekly Program');
const ws = base.getTable('Workout Sessions');

const prog = await wp.selectRecordsAsync({ fields: ['Day', 'Status'] });
const prochaine = prog.records.filter(r => r.getCellValueAsString('Status') === 'Prochaine');

if (prochaine.length === 0) {
    console.log('Aucune séance « Prochaine » — rien à faire.');
} else {
    const jour = prochaine[0].getCellValueAsString('Day');

    // Une séance de CE jour a-t-elle été loggée dans les dernières 24 h ?
    // Si oui, c'est que la bascule n'a pas eu lieu : l'app aurait déjà changé le Status.
    const sess = await ws.selectRecordsAsync({ fields: ['Date', 'Jour du programme'] });
    const limite = Date.now() - 24 * 60 * 60 * 1000;
    const faite = sess.records.some(r => {
        const d = r.getCellValue('Date');
        return d
            && new Date(d).getTime() >= limite
            && r.getCellValueAsString('Jour du programme') === jour;
    });

    if (!faite) {
        console.log('Séance « Prochaine » = ' + jour + ' — aucune séance de ce jour dans les 24 h. Rien à faire.');
    } else {
        // Rotation alphabétique sur les valeurs de Day présentes, en bouclant (A -> B -> A).
        // Même règle que dans l'app, pour que les deux ne se contredisent jamais.
        const jours = [...new Set(prog.records.map(r => r.getCellValueAsString('Day')).filter(Boolean))].sort();
        const suivant = jours[(jours.indexOf(jour) + 1) % jours.length];

        const maj = prog.records
            .filter(r => {
                const d = r.getCellValueAsString('Day');
                return d === jour || d === suivant;
            })
            .map(r => {
                const estLaSeanceFaite = r.getCellValueAsString('Day') === jour && suivant !== jour;
                return {
                    id: r.id,
                    fields: { 'Status': { name: estLaSeanceFaite ? 'Complétée' : 'Prochaine' } }
                };
            });

        for (let i = 0; i < maj.length; i += 50) {
            await wp.updateRecordsAsync(maj.slice(i, i + 50));
        }

        console.log('Rattrapage : ' + jour + ' → Complétée, ' + suivant + ' → Prochaine (' + maj.length + ' lignes).');
    }
}
