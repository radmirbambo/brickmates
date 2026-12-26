[![Brickmates. Two little builders on an island. Play together in your browser.](assets/preview.jpg)](https://radmirbambo.github.io/brickmates/)

<p align="center">
  <strong><a href="https://radmirbambo.github.io/brickmates/?lang=en">Play in English</a></strong>
  &nbsp; · &nbsp;
  <strong><a href="https://radmirbambo.github.io/brickmates/?lang=ru">Играть по-русски</a></strong>
  &nbsp; · &nbsp;
  <a href="README.ru.md">Описание на русском</a>
</p>

A parcel washes up on the beach. Inside are two keys to a house that isn't there yet. The cat who delivered it expects breakfast.

**Brickmates** is a tiny co-op game for two. Play on one keyboard, pass a phone back and forth, or send a private link to someone far away. No account or installation required.

[![Gameplay. Two players cross the islands, play a duet, build a roof and move in.](media/play.gif)](https://radmirbambo.github.io/brickmates/)

## A date on an island

Pick two of 16 characters and give them your names. Catch fireflies by stretching a thread between you. Play four notes for your partner to echo at the lighthouse. That little tune comes home with you.

After the story, try the piano. Change the furniture, build a mosaic together and put it on a postcard with your own message. Three pink shells are hidden around the islands.

## Choose how to play

| | Move | Interact |
| --- | --- | --- |
| Player 1 | W A S D | E |
| Player 2 | Arrow keys | Enter |

**Phone or mouse.** Tap a character, then a destination. Tap an object to walk up and use it. The yellow button takes you toward your next goal. Tap the task at the top for a hint.

**Two screens.** Choose **Play online** and send the invite privately. The second player opens the link and picks their own hero. Each screen can use a different language. Keep both tabs open. The host’s browser saves the island. To reconnect, the host can choose **Pause → Invite**.

**Keyboard shortcuts.** Space moves toward the objective. H gives a hug. M opens the map or the furniture menu. B opens the mosaic at home. Esc pauses the game.

**Offline.** [Download the single HTML file](https://github.com/radmirbambo/brickmates/releases/latest/download/brickmates.html) and open it in a desktop browser. The download contains both languages, the art, fonts and music. Invitations require the web version.

## How it works

The game runs in plain JavaScript using Canvas 2D and Web Audio. There are no runtime packages. The game draws its [16 characters](src/actors.js), [island scenery](src/props.js) and [interiors](src/room.js) in code. [Art and font credits](CREDITS.md).

Local play uses browser storage. There is no account system, analytics script or game database. Only the optional online mode contacts [PeerServer Cloud](https://peerjs.com/server/cloud) and [Cloudflare STUN](https://developers.cloudflare.com/realtime/turn/faq/) to connect the two browsers. The services receive connection metadata. Your partner can see your IP address, chosen names and game actions. Share the invitation with someone you trust.

Play uses a direct WebRTC data channel. There is no relay server, so [some network combinations](https://peerjs.com/client/faq) won’t connect. Try a different network or play on one screen.

## Run it locally

With Node.js 20 or newer, run `npm start` and open [127.0.0.1:4173](http://127.0.0.1:4173/). The source runs as served. No install step is needed for the game or the Node tests.

| Command | Result |
| --- | --- |
| `npm test` | Run the offline logic tests, including routes, saves and sync |
| `npm run build` | Copy the static site into `dist/` |
| `npm ci` | Install optional tools for packaging and browser tests |
| `npm run offline` | Bundle a portable `dist/brickmates.html` |
| `./check.sh` | Run all local checks including both browser playthroughs when the tools and Chrome are installed |
| `npm run test:browser -- --online` | Opt into a real connection between two isolated Chrome contexts |

## License

[MIT](LICENSE) covers the game code, artwork, music and sound effects. The two [fonts](CREDITS.md#fonts) retain their SIL Open Font Licenses.

If you enjoyed the game, star the repository so you can find it again for your next date.
