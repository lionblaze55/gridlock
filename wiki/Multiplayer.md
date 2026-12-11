# Multiplayer

Everyone in a game shares one city: the same traffic, people, cops, time of day and weather. You can work together or fight (player-versus-player can be switched off in Settings).

## Ways to play together

| How | Where it works | How to join |
|---|---|---|
| **Online room** | Only the version of the game hosted on Claude | Create a room and share the 4-letter code. |
| **LAN, hosted from a phone** | The Android app | Multiplayer → Host a LAN game. You get an address like `192.168.1.20:8080`. Friends on the same Wi-Fi (or your hotspot) join it from the app's Join LAN, or by opening that address in any browser, since the host phone serves the game. |
| **LAN, hosted from a computer** | Any computer with Node.js | Put `lan-server.js` next to `gridlock.html` and run `node lan-server.js`. |

The browser version on the website is single-player.

Games on your Wi-Fi are found automatically. Hosts can switch off broadcasting in Settings (**Broadcast my LAN games**).

## Hosted worlds

A host can play one of their own saves as the world. Each guest gets a profile inside that world, with their own money, things, cars, property and skills, stored in the host's save. When a guest comes back to the same world, they pick up where they left off.

## The shared city

One player, the host if there is one, otherwise the first player outdoors, is the "city authority": only that game spawns traffic, parked cars and pedestrians, and it spawns them around every player. Everyone else sees the same people and cars. Damage, car theft, takedowns and hacks are passed to whoever owns the thing you hit. The clock and weather follow the host.

## In a game

- **Chat:** T on a keyboard, or the chat button.
- **Scoreboard:** tap the room tag under your weapon.
- Your name and name-tag colour are set on the Multiplayer screen.
