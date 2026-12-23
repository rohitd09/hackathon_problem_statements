// Generated from reference/capabl-stories.html by "npm run content". Do not edit by hand.
export type Category = 'College' | 'Government' | 'Community'
export interface Problem {
  id: string
  category: Category
  title: string
  summary: string
  story: string[]
  build: { Agent: string; RAG: string; Tools: string }
}
export const site = {
  "title": "Nine problems worth building for",
  "intro": "Each card is a problem statement for an AI agent with RAG and tool calling. Open one to read what the people in it are dealing with today.",
  "note": "The people, places and figures in these stories are fictional. They illustrate common situations and do not describe real cases."
}
export const categories: { name: Category; intro: string }[] = [
  {
    "name": "College",
    "intro": "Students, mentors and staff who lose time to work that repeats every semester."
  },
  {
    "name": "Government",
    "intro": "Officers with fixed deadlines and scattered records, and the citizens waiting on them."
  },
  {
    "name": "Community",
    "intro": "Families, farmers and small NGOs who need clear answers and have few people to ask."
  }
]
export const problems: Problem[] = [
  {
    "id": "support",
    "category": "College",
    "title": "Student support desk",
    "summary": "Students wait days for answers and certificates because every query passes through a few overloaded staff.",
    "story": [
      "Sneha needs a bonafide certificate for her education loan. The bank wants it by Friday. On Monday she stands in line for 40 minutes and learns she needs a form from another counter. That counter closes at one.",
      "On Tuesday she asks the class WhatsApp group how long it takes. She gets four different answers. Someone shares a circular from 2023.",
      "Behind the glass, Prakash has answered the same exam fee question 31 times since morning. Sneha's form is somewhere in the pile to his left. He knows it is urgent, because all of them say urgent. On Friday evening the certificate is ready. The bank closed at four."
    ],
    "build": {
      "Agent": "Answers queries, raises requests and follows up until they close",
      "RAG": "Regulations, circulars, fee rules and exam notices",
      "Tools": "Student records, ticketing, certificate generator, WhatsApp"
    }
  },
  {
    "id": "early",
    "category": "College",
    "title": "Early academic support",
    "summary": "Mentors find out a student is struggling only after the exam results, when there is little left to change.",
    "story": [
      "Vikram sat in the second row in August. By September he had moved to the back. In October he missed nine classes, spread over five subjects, so no single teacher thought much of it.",
      "His mentor, Dr. Lakshmi, looks after 42 students. The attendance is in one system, the internal marks in another, and the lab record is in a register. She means to put them together every month. This month she had two inspections and a conference.",
      "The results come out in January. Vikram has failed three papers. When she calls him in, he says he got lost in week four and was too embarrassed to ask. She checks the register. Week four is where the absences begin."
    ],
    "build": {
      "Agent": "Spots risk signals, suggests a support plan and tracks progress. Only the mentor sees the flags",
      "RAG": "Syllabus, course material and past intervention notes",
      "Tools": "Attendance and marks data, meeting scheduler, practice quiz generator"
    }
  },
  {
    "id": "placement",
    "category": "College",
    "title": "Placement preparation",
    "summary": "One placement cell prepares hundreds of students with the same generic advice, whatever role they want.",
    "story": [
      "Aditya has applied to 27 companies with the same resume. He has heard back from three. He solves coding problems every night because everyone in the hostel does, though the role he wants is in data analysis.",
      "The placement officer, Mr. Thomas, has 640 final-year students and one assistant. His mock interviews are booked until the week after the first company arrives. He sends everyone the same PDF of 100 common questions.",
      "In the interview, Aditya is asked to explain a drop in a sales chart. He has never practised that. On the bus home he learns that a senior was asked the same question last year. She had written it all down in a form nobody opened."
    ],
    "build": {
      "Agent": "Compares a student with a role, builds a plan and runs mock interviews",
      "RAG": "Job descriptions, past interview experiences and course content",
      "Tools": "Resume parser, coding test runner, calendar, progress tracker"
    }
  },
  {
    "id": "grievance",
    "category": "Government",
    "title": "Grievance resolution",
    "summary": "Civic complaints arrive on many channels, get duplicated or misrouted, and citizens never learn what happened.",
    "story": [
      "The streetlight outside Farida's building has been out for seven weeks. Below it is a pothole that fills when it rains. She has complained on the app, by phone, and once in person. She has three reference numbers.",
      "At the ward office, Suresh opens 214 new complaints. At least 30 are about the same light, each worded differently. The pothole went to the electrical department because the complaint mentioned a light. Electrical closed it as \"not ours\".",
      "On Thursday night a delivery rider goes down in the dark. He is bruised, and his phone is broken. Farida opens the app to report it. Her first complaint says \"Resolved\"."
    ],
    "build": {
      "Agent": "Classifies complaints, merges duplicates, routes them and escalates delays",
      "RAG": "Department rules, service timelines and resolved cases",
      "Tools": "Maps, ticketing, image analysis, SMS updates"
    }
  },
  {
    "id": "rti",
    "category": "Government",
    "title": "RTI response assistant",
    "summary": "Information officers search years of files by hand to answer RTI requests before a legal deadline.",
    "story": [
      "Mr. Deshmukh is a Public Information Officer. He is also in charge of stores, two pending audits and the office generator. The RTI request on his desk has 14 questions about road repairs over six years.",
      "Three of the questions can be answered from a spreadsheet. The rest are in files. Some are in the record room, some went to another division when the department was split, and one is with an officer who is on leave.",
      "On day 26 of 30 he finds the contractor list. It carries home addresses and phone numbers that have to be blacked out by hand. He sends a partial reply on the last day. The applicant files an appeal. In the same cupboard is a reply from 2022 that answers nine of the same questions."
    ],
    "build": {
      "Agent": "Splits the request, finds records and drafts a reply for the officer to sign",
      "RAG": "RTI Act, past decisions and department records",
      "Tools": "Document search, personal data redaction, deadline tracker"
    }
  },
  {
    "id": "panchayat",
    "category": "Government",
    "title": "Gram panchayat planning",
    "summary": "Villages miss funding because meeting decisions, scheme rules and budgets never come together in one plan.",
    "story": [
      "At the gram sabha, 60 people agree on one thing. The school needs a working toilet block before June. Kavita, the panchayat secretary, writes it in the register along with 22 other requests.",
      "She serves two villages. That evening she looks for a scheme that could pay for it. The guidelines run to 90 pages in English, and an amendment has changed the cost limit. She calls the block office twice. The line is busy, then it is lunch.",
      "She submits the plan with the old limit. It comes back in March with one line of remarks. By the time she corrects it, the funds for the year are committed. In June the school opens. The older girls still go home at noon."
    ],
    "build": {
      "Agent": "Turns meeting notes into proposals, matches funding and tracks work",
      "RAG": "Scheme guidelines, past plans and meeting records",
      "Tools": "Speech to text, budget calculator, maps, report generator"
    }
  },
  {
    "id": "welfare",
    "category": "Community",
    "title": "Welfare scheme navigator",
    "summary": "Families miss benefits they qualify for because the rules are scattered and hard to understand.",
    "story": [
      "Salma stitches blouses at home and has two daughters in school. A neighbour says there is a scholarship. Another says it ended. A man near the bus stand offers to fill in the form for 500 rupees.",
      "She takes a day off, which costs her a day's income, and goes to the service centre. She is told her income certificate has expired. She renews it and returns eleven days later. Now the name on the bank passbook does not match the one on her Aadhaar.",
      "Nobody has told her about the second scheme, for which she already has every document. She finds out in April, from a poster. The last date was in February."
    ],
    "build": {
      "Agent": "Asks simple questions by voice, checks eligibility and guides the application",
      "RAG": "Central and state scheme documents",
      "Tools": "Eligibility engine, document checklist, translation, reminders"
    }
  },
  {
    "id": "farmer",
    "category": "Community",
    "title": "Farmer advisory",
    "summary": "Small farmers make urgent crop decisions on guesswork because expert advice comes late or not at all.",
    "story": [
      "Basavaraj finds brown spots on his tomato leaves on a Sunday morning. By evening they are on the next row. He has two acres and a loan due after the harvest.",
      "He sends a photo to his nephew, who sends back a video about a different crop. The extension officer covers 19 villages and says he can come on Thursday. The dealer in town looks at the photo for a few seconds and sells him two bottles.",
      "He sprays on Monday afternoon. It rains on Monday night, as the forecast had said it would. By Thursday a third of the crop is gone. The officer turns a leaf over and names the disease. The spray was meant for insects."
    ],
    "build": {
      "Agent": "Combines crop stage, weather and symptoms, and sends unclear cases to an expert",
      "RAG": "Agricultural university advisories and pest guides",
      "Tools": "Weather API, market prices, image analysis, voice calls"
    }
  },
  {
    "id": "ngo",
    "category": "Community",
    "title": "NGO operations",
    "summary": "Small NGOs spend their scarce hours on proposals and donor reports, and still miss grants that fit them.",
    "story": [
      "Grace runs evening classes for 85 children with four teachers and a borrowed hall. She started this to teach. Tonight she is matching receipts to a budget line called \"Other direct costs\".",
      "Three donors want three reports. Each has its own format, its own dates and its own definition of a child reached. The attendance is in notebooks. The photos are on a volunteer's phone, and he has moved to Pune.",
      "At midnight she finds a grant that describes her work almost word for word. It asks for two years of impact data and closes in 36 hours. She has the data. It is in the notebooks. She closes the laptop, because class starts at five tomorrow and nobody has planned the lesson."
    ],
    "build": {
      "Agent": "Finds grants, drafts proposals and prepares donor reports",
      "RAG": "Past proposals, field reports and funder guidelines",
      "Tools": "Grant search, impact calculator, expense tracker, report builder"
    }
  }
]
export const problemById = (id: string) => problems.find(p => p.id === id)
