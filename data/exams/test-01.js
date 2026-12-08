export const test01 = {
  id: "test-01",
  title: "Đề 01 - B1 NNKC Mock Test",
  durationSec: 25 * 60,
  sections: {
    listening: [
      {
        partTitle: "Part 1",
        layout: "grid-cards",
        instruction: "Questions 1-7. Listen and choose the correct picture (A, B, or C).",
        audioUrl: "/audio/test-01/l-part1.mp3",
        questions: [
          {
            id: "l1_q1",
            number: 1,
            prompt: "How will Rose travel to school tomorrow?",
            correctAnswer: "B",
            options: [
              { label: "A", text: "By car" },
              { label: "B", text: "By bus" },
              { label: "C", text: "By bicycle" },
            ],
          },
          {
            id: "l1_q2",
            number: 2,
            prompt: "What time does the morning train leave?",
            correctAnswer: "A",
            options: [
              { label: "A", text: "7:15" },
              { label: "B", text: "7:45" },
              { label: "C", text: "8:15" },
            ],
          },
          {
            id: "l1_q3",
            number: 3,
            prompt: "What did Anna buy at the market?",
            correctAnswer: "C",
            options: [
              { label: "A", text: "Fresh apples" },
              { label: "B", text: "Brown bread" },
              { label: "C", text: "Green tea" },
            ],
          },
          {
            id: "l1_q4",
            number: 4,
            prompt: "Where did David leave his umbrella?",
            correctAnswer: "B",
            options: [
              { label: "A", text: "Near the front door" },
              { label: "B", text: "Inside the coffee shop" },
              { label: "C", text: "In the back seat" },
            ],
          },
          {
            id: "l1_q5",
            number: 5,
            prompt: "What birthday gift did Sarah receive?",
            correctAnswer: "B",
            options: [
              { label: "A", text: "A silver necklace" },
              { label: "B", text: "A pair of boots" },
              { label: "C", text: "A wool coat" },
            ],
          },
          {
            id: "l1_q6",
            number: 6,
            prompt: "Which vehicle is the man's job?",
            correctAnswer: "A",
            options: [
              { label: "A", text: "Taxi driver" },
              { label: "B", text: "Police officer" },
              { label: "C", text: "Delivery van driver" },
            ],
          },
          {
            id: "l1_q7",
            number: 7,
            prompt: "What will the weather be like this afternoon?",
            correctAnswer: "C",
            options: [
              { label: "A", text: "Heavy rain" },
              { label: "B", text: "Strong wind" },
              { label: "C", text: "Sunny and warm" },
            ],
          },
        ],
      },
      {
        partTitle: "Part 2",
        layout: "choice-list",
        instruction: "Questions 8-13. Listen to a conversation and choose A, B, or C.",
        audioUrl: "/audio/test-01/l-part2.mp3",
        questions: [
          {
            id: "l2_q8",
            number: 8,
            prompt: "Why is Mark calling Clara?",
            correctAnswer: "A",
            options: [
              { label: "A", text: "To change the meeting time" },
              { label: "B", text: "To cancel the trip" },
              { label: "C", text: "To ask for a receipt" },
            ],
          },
          {
            id: "l2_q9",
            number: 9,
            prompt: "What does Clara need to bring to the workshop?",
            correctAnswer: "C",
            options: [
              { label: "A", text: "Her laptop" },
              { label: "B", text: "Printed brochures" },
              { label: "C", text: "A notebook and pen" },
            ],
          },
          {
            id: "l2_q10",
            number: 10,
            prompt: "How much does a student ticket cost?",
            correctAnswer: "B",
            options: [
              { label: "A", text: "$5" },
              { label: "B", text: "$8" },
              { label: "C", text: "$12" },
            ],
          },
          {
            id: "l2_q11",
            number: 11,
            prompt: "What is the main problem with the new hall?",
            correctAnswer: "A",
            options: [
              { label: "A", text: "Limited parking spaces" },
              { label: "B", text: "Poor lighting" },
              { label: "C", text: "No air conditioning" },
            ],
          },
          {
            id: "l2_q12",
            number: 12,
            prompt: "When will the new sports club open?",
            correctAnswer: "C",
            options: [
              { label: "A", text: "Next Monday" },
              { label: "B", text: "Mid-May" },
              { label: "C", text: "Early June" },
            ],
          },
          {
            id: "l2_q13",
            number: 13,
            prompt: "What does the speaker recommend visiting first?",
            correctAnswer: "B",
            options: [
              { label: "A", text: "The city museum" },
              { label: "B", text: "The botanical garden" },
              { label: "C", text: "The old harbor" },
            ],
          },
        ],
      },
      {
        partTitle: "Part 3",
        layout: "split",
        instruction:
          "Questions 14-20. Listen to a radio interview about a small town and choose A, B, or C.",
        audioUrl: "/audio/test-01/l-part3.mp3",
        notesTitle: "TOWN PROFILE NOTES",
        notesLines: [
          "Estimated population: (14) ..................",
          "Main business run by the speaker: (15) ..................",
          "Local crops grown nearby: potatoes and (16) ..................",
          "Products made by a local workshop: (17) ..................",
          "Historic building restored: (18) ..................",
          "Quiet place for visitors to walk: (19) ..................",
          "Place open to visitors every weekend: (20) ..................",
        ],
        questions: [
          {
            id: "l3_q14",
            number: 14,
            prompt: "Estimated population of the town:",
            correctAnswer: "B",
            options: [
              { label: "A", text: "10,000" },
              { label: "B", text: "7,500" },
              { label: "C", text: "5,000" },
            ],
          },
          {
            id: "l3_q15",
            number: 15,
            prompt: "Main business run by the speaker:",
            correctAnswer: "C",
            options: [
              { label: "A", text: "A local bank" },
              { label: "B", text: "A bookshop" },
              { label: "C", text: "A small guesthouse" },
            ],
          },
          {
            id: "l3_q16",
            number: 16,
            prompt: "Local crops grown nearby:",
            correctAnswer: "C",
            options: [
              { label: "A", text: "Tomatoes" },
              { label: "B", text: "Onions" },
              { label: "C", text: "Carrots" },
            ],
          },
          {
            id: "l3_q17",
            number: 17,
            prompt: "Products made by a local workshop:",
            correctAnswer: "B",
            options: [
              { label: "A", text: "Garden tools" },
              { label: "B", text: "Wooden boats" },
              { label: "C", text: "Clay pots" },
            ],
          },
          {
            id: "l3_q18",
            number: 18,
            prompt: "How long ago was the old hall repaired?",
            correctAnswer: "B",
            options: [
              { label: "A", text: "1 year ago" },
              { label: "B", text: "10 years ago" },
              { label: "C", text: "5 years ago" },
            ],
          },
          {
            id: "l3_q19",
            number: 19,
            prompt: "Where can visitors walk in quiet surroundings?",
            correctAnswer: "B",
            options: [
              { label: "A", text: "The main square" },
              { label: "B", text: "The riverside garden" },
              { label: "C", text: "The bus station" },
            ],
          },
          {
            id: "l3_q20",
            number: 20,
            prompt: "What is open to visitors every weekend?",
            correctAnswer: "A",
            options: [
              { label: "A", text: "The local heritage museum" },
              { label: "B", text: "The town council office" },
              { label: "C", text: "The private library" },
            ],
          },
        ],
      },
    ],

    reading: [
      {
        partTitle: "Part 1",
        layout: "notice-list",
        instruction: "Questions 1-5. Read each short notice and choose A, B, or C.",
        questions: [
          {
            id: "r1_q1",
            number: 1,
            noticeText: "Students must show their ID card before entering the study hall.",
            correctAnswer: "A",
            options: [
              { label: "A", text: "Students need an ID card to go into the study hall." },
              { label: "B", text: "ID cards are issued inside the study hall." },
              { label: "C", text: "Only staff need to carry an ID card." },
            ],
          },
          {
            id: "r1_q2",
            number: 2,
            noticeText: "Discounted sale items cannot be exchanged or refunded.",
            correctAnswer: "B",
            options: [
              { label: "A", text: "You can get cash back on sale items." },
              { label: "B", text: "Items bought on sale are non-refundable." },
              { label: "C", text: "There are no discounts available today." },
            ],
          },
          {
            id: "r1_q3",
            number: 3,
            noticeText: "Please do not park bicycles near the main gate during class hours.",
            correctAnswer: "C",
            options: [
              { label: "A", text: "Bicycles must be parked right by the main gate." },
              { label: "B", text: "Class hours have been moved outside." },
              { label: "C", text: "Leave bikes away from the main gate while classes run." },
            ],
          },
          {
            id: "r1_q4",
            number: 4,
            noticeText: "Library closes 30 minutes earlier every Friday for inventory.",
            correctAnswer: "A",
            options: [
              { label: "A", text: "On Fridays, the library shuts earlier than usual." },
              { label: "B", text: "The library is closed all day on Friday." },
              { label: "C", text: "Inventory takes place every morning." },
            ],
          },
          {
            id: "r1_q5",
            number: 5,
            noticeText: "Free delivery on orders over $40 within the city center.",
            correctAnswer: "B",
            options: [
              { label: "A", text: "All deliveries cost extra in the city center." },
              { label: "B", text: "Orders above $40 get free local delivery." },
              { label: "C", text: "Orders under $40 have free shipping." },
            ],
          },
        ],
      },
      {
        partTitle: "Part 2",
        layout: "split",
        instruction: "Questions 6-10. Read the passage and choose A, B, C, or D.",
        passageTitle: "Plans for the Seafront Sports Ground",
        passageParagraphs: [
          "A property firm has proposed replacing an older coastal sports club with a modern entertainment complex featuring cinemas, cafes, and shops. However, a group of local residents has spoken out against knocking down sports facilities that families have used for more than twenty years.",
          "Residents worry that larger crowds and heavier evening traffic will disturb nearby homes, while the planned parking area may not handle peak demand. Shop and cafe owners near the coast hope new visitors will boost business, whereas community members want green space and outdoor exercise areas protected.",
        ],
        questions: [
          {
            id: "r2_q6",
            number: 6,
            prompt: "What is the main purpose of the passage?",
            correctAnswer: "B",
            options: [
              { label: "A", text: "To advertise new shops near the coast" },
              { label: "B", text: "To present arguments around a redevelopment plan" },
              { label: "C", text: "To explain how to join a sports club" },
              { label: "D", text: "To complain about bus timetables" },
            ],
          },
          {
            id: "r2_q7",
            number: 7,
            prompt: "How long have families been using the current sports club?",
            correctAnswer: "C",
            options: [
              { label: "A", text: "Less than five years" },
              { label: "B", text: "Exactly ten years" },
              { label: "C", text: "Over twenty years" },
              { label: "D", text: "Almost fifty years" },
            ],
          },
          {
            id: "r2_q8",
            number: 8,
            prompt: "What concern do local residents raise about the new complex?",
            correctAnswer: "A",
            options: [
              { label: "A", text: "Noise, traffic, and insufficient parking" },
              { label: "B", text: "Lack of restaurants inside the building" },
              { label: "C", text: "Distance from the main road" },
              { label: "D", text: "High ticket prices for movies" },
            ],
          },
          {
            id: "r2_q9",
            number: 9,
            prompt: "Why do some nearby business owners support the project?",
            correctAnswer: "D",
            options: [
              { label: "A", text: "They want to close their current shops" },
              { label: "B", text: "They dislike outdoor sports" },
              { label: "C", text: "They own the sports club land" },
              { label: "D", text: "They expect more visitors to the area" },
            ],
          },
          {
            id: "r2_q10",
            number: 10,
            prompt: "What do community members prefer to keep?",
            correctAnswer: "B",
            options: [
              { label: "A", text: "More cinema screens" },
              { label: "B", text: "Space for sports and outdoor activity" },
              { label: "C", text: "Larger commercial warehouses" },
              { label: "D", text: "Paid highway tolls" },
            ],
          },
        ],
      },
      {
        partTitle: "Part 3",
        type: "cloze",
        layout: "split",
        instruction:
          "Questions 11-20. Read the text below and choose the correct word (A, B, C, or D) for each space.",
        passageTitle: "A Virtual Tour of London",
        passageParagraphs: [
          "How would you like a tour of London (0) from your sofa? In the future it may be possible (11) ______ everyone to do this. Virtual London is a large-scale 3D digital simulation of London. It shows buildings in three dimensions; if you saw it you (12) ______ be amazed.",
          "The model was created by a team at University College London, and its main (13) ______ was to help architects and town planners look at the effect new buildings will have on the area. The information used (14) ______ produce the simulation was (15) ______ from details of existing buildings and from aircraft flying over the area.",
          "The creators want to encourage the public to participate in the project; local people will be (16) ______ in the project because they will be more (17) ______ of changes in their environment. In addition, if businesses are thinking of relocating their offices to London, they will be (18) ______ to see a detailed picture of the area before they move.",
          "This could help them choose (19) ______ suitable location based on factors such as nearby transport links, available office space, and the general environment. By using this virtual model, companies can make (20) ______ decisions without spending time or money on unnecessary site visits.",
        ],
        questions: [
          {
            id: "r3_q11",
            number: 11,
            correctAnswer: "B",
            options: [
              { label: "A", text: "by" },
              { label: "B", text: "for" },
              { label: "C", text: "with" },
              { label: "D", text: "from" },
            ],
          },
          {
            id: "r3_q12",
            number: 12,
            correctAnswer: "B",
            options: [
              { label: "A", text: "will" },
              { label: "B", text: "would" },
              { label: "C", text: "must" },
              { label: "D", text: "can" },
            ],
          },
          {
            id: "r3_q13",
            number: 13,
            correctAnswer: "B",
            options: [
              { label: "A", text: "role" },
              { label: "B", text: "purpose" },
              { label: "C", text: "solution" },
              { label: "D", text: "idea" },
            ],
          },
          {
            id: "r3_q14",
            number: 14,
            correctAnswer: "A",
            options: [
              { label: "A", text: "to" },
              { label: "B", text: "for" },
              { label: "C", text: "by" },
              { label: "D", text: "in" },
            ],
          },
          {
            id: "r3_q15",
            number: 15,
            correctAnswer: "C",
            options: [
              { label: "A", text: "invented" },
              { label: "B", text: "opened" },
              { label: "C", text: "collected" },
              { label: "D", text: "finished" },
            ],
          },
          {
            id: "r3_q16",
            number: 16,
            correctAnswer: "A",
            options: [
              { label: "A", text: "interested" },
              { label: "B", text: "bored" },
              { label: "C", text: "worried" },
              { label: "D", text: "surprised" },
            ],
          },
          {
            id: "r3_q17",
            number: 17,
            correctAnswer: "B",
            options: [
              { label: "A", text: "afraid" },
              { label: "B", text: "aware" },
              { label: "C", text: "proud" },
              { label: "D", text: "fond" },
            ],
          },
          {
            id: "r3_q18",
            number: 18,
            correctAnswer: "C",
            options: [
              { label: "A", text: "possible" },
              { label: "B", text: "likely" },
              { label: "C", text: "able" },
              { label: "D", text: "ready" },
            ],
          },
          {
            id: "r3_q19",
            number: 19,
            correctAnswer: "A",
            options: [
              { label: "A", text: "a" },
              { label: "B", text: "an" },
              { label: "C", text: "the" },
              { label: "D", text: "any" },
            ],
          },
          {
            id: "r3_q20",
            number: 20,
            correctAnswer: "D",
            options: [
              { label: "A", text: "slow" },
              { label: "B", text: "careless" },
              { label: "C", text: "hard" },
              { label: "D", text: "better" },
            ],
          },
        ],
      },
    ],

    writing: [
      {
        partTitle: "Part 1",
        type: "rewrite",
        heading: "Questions 1-5",
        instruction:
          "Rewrite each sentence so that the second sentence has the same meaning as the first.",
        example: {
          source: "This book was written by Minh.",
          target: "Minh is the writer of this book.",
        },
        questions: [
          {
            id: "w1_q1",
            number: 1,
            sourceSentence: "Many fans watched the final match in 2022.",
            prefix: "The final match",
            suffix: "in 2022.",
            sampleAnswer: "was watched by many fans",
          },
          {
            id: "w1_q2",
            number: 2,
            sourceSentence: "I haven't visited that museum for five years.",
            prefix: "I last",
            suffix: "five years ago.",
            sampleAnswer: "visited that museum",
          },
          {
            id: "w1_q3",
            number: 3,
            sourceSentence: "Review your notes or you might forget the main ideas.",
            prefix: "If you",
            suffix: ", you might forget the main ideas.",
            sampleAnswer: "don't review your notes",
            acceptedAnswers: ["do not review your notes"],
          },
          {
            id: "w1_q4",
            number: 4,
            sourceSentence: "The rain was too heavy for us to walk to the park.",
            prefix: "The rain wasn't",
            suffix: "walk to the park.",
            sampleAnswer: "light enough for us to",
          },
          {
            id: "w1_q5",
            number: 5,
            sourceSentence: "Lan cycles to work every morning. It keeps her fit.",
            prefix: "Lan cycles to work every morning,",
            suffix: "fit.",
            sampleAnswer: "which keeps her",
          },
        ],
      },
      {
        partTitle: "Part 2",
        type: "essay",
        question: {
          id: "w2_q6",
          label: "Question 6",
          context:
            "Your cousin is hosting a family celebration next weekend and you want to invite your friend, Alex, to join.",
          prompt: "Write an email to Alex. In your email, you should:",
          bullets: [
            "invite Alex to the celebration",
            "say when and where it will take place",
            "suggest what to wear",
          ],
          wordLimitText: "Write 35-45 words.",
        },
      },
    ],

    speaking: [
      {
        title: "Part 1: Social Interaction (10 points)",
        questions: [
          "1. Where do you live?",
          "2. How long have you lived there?",
          "3. What do you enjoy doing on weekends?",
          "4. Do you prefer studying in the morning or in the evening?",
        ],
      },
      {
        title: "Part 2: Topic Discussion (10 points)",
        questions: [
          "1. Describe a place you like to visit with friends or family.",
          "2. Why do you enjoy going there?",
          "3. How often do you visit it?",
        ],
      },
    ],
  },
};
