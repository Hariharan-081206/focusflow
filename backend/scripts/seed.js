// import dotenv from "dotenv";
// dotenv.config();

// import redis from "../config/redis.js";
// import { createRoom, deleteRoom } from "../models/roomModel.js";

// async function run() {
//   try {
//     console.log("Seeding Redis rooms...");

//     await deleteRoom("room_main").catch(() => {});
//     await deleteRoom("room_study").catch(() => {});

//     await createRoom({
//       roomId: "room_main",
//       name: "Main Focus Room",
//       owner: "",
//       settings: { focusMin: 25, shortBreakMin: 5, longBreakMin: 15, longBreakInterval: 4, autoStartNext: true }
//     });

//     await createRoom({
//       roomId: "room_study",
//       name: "Study Group",
//       owner: "",
//       settings: { focusMin: 50, shortBreakMin: 10, longBreakMin: 30, longBreakInterval: 3, autoStartNext: false }
//     });

//     console.log("Redis rooms seeded.");
//     process.exit(0);
//   } catch (err) {
//     console.error("Seed error:", err);
//     process.exit(1);
//   }
// }

// run();

// src/scripts/seed.js
import dotenv from "dotenv";
dotenv.config();

import { createRoom, deleteRoom } from "../models/roomModel.js";

async function run() {
  try {
    console.log("Seeding Redis rooms...");

    await deleteRoom("room_main").catch(() => {});
    await deleteRoom("room_study").catch(() => {});

    await createRoom({
      roomId: "room_main",
      name: "Main Focus Room",
      owner: "",
      settings: {
        focusMin: 25,
        shortBreakMin: 5,
        longBreakMin: 15,
        longBreakInterval: 4,
        autoStartNext: true,
      },
    });

    await createRoom({
      roomId: "room_study",
      name: "Study Group",
      owner: "",
      settings: {
        focusMin: 50,
        shortBreakMin: 10,
        longBreakMin: 30,
        longBreakInterval: 3,
        autoStartNext: false,
      },
    });

    console.log("Redis rooms seeded.");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

run();
