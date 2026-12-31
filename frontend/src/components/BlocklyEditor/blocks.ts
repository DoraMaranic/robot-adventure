// Programski blokovi za robota.

export const BLOCKS = [
  {
    type: "robot_start",
    message0: "kad krene",
    nextStatement: null,
    colour: "#3BB273",
  },
  {
    type: "robot_move",
    message0: "idi naprijed",
    previousStatement: null,
    nextStatement: null,
    colour: "#5963CE",
  },
  {
    type: "robot_turn_left",
    message0: "okreni se lijevo",
    previousStatement: null,
    nextStatement: null,
    colour: "#5963CE",
  },
  {
    type: "robot_turn_right",
    message0: "okreni se desno",
    previousStatement: null,
    nextStatement: null,
    colour: "#5963CE",
  },
  {
    type: "robot_repeat",
    message0: "ponovi %1 puta",
    args0: [{ type: "field_robot_repeat", name: "TIMES", value: 3, min: 1, max: 10, precision: 1 }],
    message1: "%1",
    args1: [{ type: "input_statement", name: "DO" }],
    previousStatement: null,
    nextStatement: null,
    colour: "#1FA99D",
  },
];

// Blokovi koji se prikazuju u izborniku s lijeve strane.
export const TOOLBOX = {
  kind: "flyoutToolbox",
  contents: [
    { kind: "block", type: "robot_move" },
    { kind: "block", type: "robot_turn_left" },
    { kind: "block", type: "robot_turn_right" },
    { kind: "block", type: "robot_repeat" },
  ],
};
