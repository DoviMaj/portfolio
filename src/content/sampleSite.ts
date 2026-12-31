// A sample design. The building, the names and every number are invented.
export const siteName = "Harbour Street 12";
export const siteTime = "Tuesday, 14:15";
export const hours = [7, 8, 9, 10, 11, 12, 13, 14];

export interface Floor {
  name: string;
  people: number;
  state: "fine" | "watch" | "stopped";
  status: string;
  summary: string;
  peopleByHour: number[];
  equipment: { name: string; movement: string }[];
}

export const firstFloorShown: Floor = {
  name: "Floor 3",
  people: 0,
  state: "stopped",
  status: "Standing still",
  summary: "Nobody has been here since 11:40, and the lift is still up.",
  peopleByHour: [6, 8, 8, 7, 5, 0, 0, 0],
  equipment: [
    { name: "Scissor lift 1", movement: "Still for 2 h 35 min" },
    { name: "Concrete pump", movement: "Still for 3 h 5 min" },
  ],
};

export const floors: Floor[] = [
  {
    name: "Roof",
    people: 4,
    state: "fine",
    status: "On plan",
    summary: "The crane has worked since 7:20.",
    peopleByHour: [2, 4, 4, 4, 3, 1, 4, 4],
    equipment: [
      { name: "Tower crane", movement: "Moving now" },
      { name: "Generator", movement: "Moved at 7:05" },
    ],
  },
  {
    name: "Floor 4",
    people: 11,
    state: "fine",
    status: "On plan",
    summary: "Eleven people are setting the window frames.",
    peopleByHour: [3, 9, 11, 11, 10, 2, 10, 11],
    equipment: [
      { name: "Scissor lift 2", movement: "Moving now" },
      { name: "Glass trolley", movement: "Moved 6 min ago" },
    ],
  },
  firstFloorShown,
  {
    name: "Floor 2",
    people: 7,
    state: "watch",
    status: "Fewer than planned",
    summary: "Seven people are here. The plan says twelve.",
    peopleByHour: [4, 7, 8, 7, 7, 1, 6, 7],
    equipment: [{ name: "Drywall hoist", movement: "Moved 18 min ago" }],
  },
  {
    name: "Floor 1",
    people: 9,
    state: "fine",
    status: "On plan",
    summary: "Painting is on its second day.",
    peopleByHour: [2, 8, 9, 9, 9, 2, 8, 9],
    equipment: [
      { name: "Paint sprayer", movement: "Moving now" },
      { name: "Work lights", movement: "Moved at 7:30" },
    ],
  },
  {
    name: "Ground",
    people: 5,
    state: "fine",
    status: "On plan",
    summary: "One delivery is being unloaded.",
    peopleByHour: [5, 6, 4, 5, 6, 3, 5, 5],
    equipment: [
      { name: "Forklift", movement: "Moving now" },
      { name: "Mixer", movement: "Moved 12 min ago" },
    ],
  },
];
