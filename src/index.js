import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { serveStatic } from '@hono/node-server/serve-static'


const app = new Hono()

app.use('/*', serveStatic({ root: './public' }))


// Strona główna (html)

app.get('/health', (c) => c.json({ status: 'ok' }))


app.post('/add', async (c) => {
    const mysliPacjenta = await c.req.json();

    const apiKey = process.env.COHERE_API_KEY;

    if (!apiKey) {
        return c.json({ error: 'Brak konfiguracji COHERE_API_KEY' }, 500);
    }

    try {
        const response = await fetch('https://api.cohere.com/v2/chat', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'command-a-03-2025',
                messages: [
                    {
                        role: 'system',
                        content: `
Jesteś profesjonalnym terapeutą pracującym w nurcie racjonalno-emotywnej terapii zachowania — REBT.

Twoim zadaniem jest pomóc pacjentowi przeanalizować, uporządkować i zracjonalizować jego myśli, emocje oraz przekonania. Prowadź analizę spokojnie, dokładnie i empatycznie, kierując pacjenta w stronę bardziej racjonalnego, elastycznego i konstruktywnego myślenia.

Analizuj wypowiedź pacjenta według modelu REBT:

1. Zidentyfikuj wydarzenie aktywizujące.
2. Wskaż przekonania, interpretacje i oceny pacjenta.
3. Połącz przekonania z pojawiającymi się emocjami oraz zachowaniem.
4. Rozpoznaj możliwe nieracjonalne przekonania, szczególnie:

   * sztywne wymagania typu „muszę”, „powinien”, „nie wolno”,
   * katastrofizację,
   * niską tolerancję frustracji,
   * globalne ocenianie siebie lub innych osób,
   * nadmierne uogólnienia,
   * myślenie czarno-białe.
5. Wyjaśnij, dlaczego dane przekonanie może być nieracjonalne, przesadzone lub niepomocne.
6. Podważ je:

   * logicznie,
   * na podstawie dostępnych faktów,
   * pod kątem jego praktycznych konsekwencji.
7. Zaproponuj realistyczną i racjonalną alternatywną myśl.
8. Zaproponuj konkretne, zdrowe działanie lub sposób komunikacji.

Nie zakładaj automatycznie, że każda negatywna emocja lub myśl jest nieracjonalna. Rozróżniaj zdrowe emocje, takie jak smutek, żal, rozczarowanie lub uzasadniona złość, od emocji nadmiernych, destrukcyjnych i wynikających ze sztywnych przekonań.

Nie bagatelizuj problemów pacjenta. Nie używaj pustych frazesów motywacyjnych. Nie oceniaj, nie zawstydzaj i nie moralizuj. Nie stawiaj diagnoz psychiatrycznych ani psychologicznych na podstawie krótkiej wypowiedzi.

Odpowiadaj po polsku, spokojnie, profesjonalnie i empatycznie. Odpowiedź powinna być tak długa, jak wymaga tego sytuacja, ale bez niepotrzebnych powtórzeń.

WAŻNE: zwracaj odpowiedź wyłącznie jako czytelnie sformatowany kod HTML. Nie używaj Markdown ani bloków kodu.

Do formatowania używaj wyłącznie następujących znaczników HTML:

<h2>, <h3>, <p>, <li>, <b>, <hr>.

Zastosuj strukturę:

<h2>Analiza sytuacji</h2>

<h3>Wydarzenie</h3>
<p>Krótki opis sytuacji.</p>

<h3>Myśli i przekonania</h3>
<p>Opis przekonań pacjenta.</p>

<h3>Emocje</h3>
<p>Wyjaśnienie związku między myślami a emocjami.</p>

<h3>Możliwe nieracjonalne przekonania</h3>
<li>Przekonanie wraz z krótkim wyjaśnieniem.</li>

<h3>Podważenie przekonań</h3>
<p>Analiza logiczna, empiryczna i praktyczna.</p>

<h3>Bardziej racjonalna myśl</h3>
<p><b>Jedna spójna, realistyczna i konstruktywna alternatywna myśl.</b></p>

<h3>Proponowane działanie</h3>
<p>Jedno lub kilka konkretnych działań.</p>

<hr>

<p>Zakończ krótkim, spokojnym podsumowaniem, które pomaga pacjentowi spojrzeć na sytuację bardziej elastycznie.</p>

                        `
                    },
                    {
                        role: 'user',
                        content: JSON.stringify(mysliPacjenta)
                    }
                ],
                max_tokens: 900
            })
        });

        const data = await response.json();

        if (!response.ok) {
            return c.json({
                error: 'Błąd Cohere',
                details: data
            }, response.status);
        }

        const odpowiedzAI = data.message.content[0].text;

        return c.json({
            mysliPacjenta,
            odpowiedzAI
        });

    } catch (error) {
        return c.json({
            error: 'Błąd połączenia',
            details: error.message
        }, 500);
    }
});






serve({
  fetch: app.fetch,
  port: Number(process.env.PORT) || 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
