# Christmas Surprise — GLB room edition

The 3D environment now uses the user's uploaded `minecraft_cozy_christmas_room_diorama.glb` as the room background/set. Three interactive stockings are placed together over the fireplace area, rather than on the Christmas tree. The existing gift/password/message flow in `main.jsx` remains connected through `onSock`.

## Run locally

```powershell
npm install
npm run dev
```

## Build

```powershell
npm run build
```

## Controls
- Drag horizontally to rotate within a limited angle.
- Pinch to zoom on touch devices.
- Tap one of the three stockings above the fireplace to open its gift.

Model asset: `public/christmas-room-3d.glb`.
