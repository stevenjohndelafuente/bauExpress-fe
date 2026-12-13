import type { Department } from "./types";

export const departments: Department[] = [
  {
    group: "College",
    name: "College of Engineering (CEng)",
    programs: [
      "Mechanical Engineering",
      "Civil Engineering",
      "Electrical Engineering",
      "Electronics Engineering",
      "Computer Engineering",
      "Industrial Engineering",
      "Instrumentation and Control Engineering",
      "Mechatronics",
    ],
  },
  {
    group: "College",
    name: "College of Business, Entrepreneurship and Accountancy (CBEA)",
    programs: [
      "Accountancy",
      "Entrepreneurship",
      "Office Administration",
      "BA - Operations Management",
      "BA - Marketing Management",
      "BA - Financial Management",
      "BA - Human Resource Management",
    ],
  },
  {
    group: "College",
    name: "College of Education (CEd)",
    programs: [
      "Secondary Education",
      "Technical-Vocational Teacher Education",
      "RTU Laboratory School - Junior High",
      "RTU Laboratory School - Senior High",
    ],
  },
  {
    group: "College",
    name: "College of Arts and Sciences (CAS)",
    programs: ["Psychology", "Political Science", "Statistics", "Biology", "Astronomy"],
  },
  { group: "Institute", name: "Institute of Architecture (IArch)", programs: [] },
  { group: "Institute", name: "Institute of Computer Studies (ICS)", programs: [] },
  { group: "Institute", name: "Institute of Human Kinetics (IHK)", programs: [] },
  { group: "Institute", name: "Institute of Industrial Technology (IIT)", programs: [] },
  {
    group: "Institute",
    name: "Institute of Flexible Learning and Digital Education (IFLDE)",
    programs: [],
  },
];
