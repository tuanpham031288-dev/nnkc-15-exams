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
            prompt: "Which coat did the girl buy?",
            correctAnswer: "B",
            explanation:
              "Cô gái mua áo có thắt lưng, không phải áo dài có cúc to, cúc nhỏ hơn và có cổ lông giữ ấm mùa đông.",
            options: [
              { label: "A", text: "Long belted coat with large buttons" },
              { label: "B", text: "Short belted coat with fur collar and small buttons" },
              { label: "C", text: "Short coat with fur collar and two large buttons" },
            ],
          },
          {
            id: "l1_q2",
            number: 2,
            prompt: "Which musical instrument would the boy prefer to learn?",
            correctAnswer: "C",
            explanation:
              "Bạn nam đã chơi đàn piano tốt, không chọn trống vì sợ bố mẹ phiền khi tập ở nhà, và chọn học đàn guitar.",
            options: [
              { label: "A", text: "Piano" },
              { label: "B", text: "Drums" },
              { label: "C", text: "Guitar" },
            ],
          },
          {
            id: "l1_q3",
            number: 3,
            prompt: "What does the girl miss about her old apartment?",
            correctAnswer: "B",
            explanation:
              "Cô gái nhớ khung cảnh và việc ngồi ngoài nhìn xuống đường phố bên dưới (ban công/tầm nhìn), dù căn hộ mới ấm hơn vì có lò sưởi lớn.",
            options: [
              { label: "A", text: "Fireplace in the living room" },
              { label: "B", text: "Balcony / view overlooking the street" },
              { label: "C", text: "Bedroom with desk and bed" },
            ],
          },
          {
            id: "l1_q4",
            number: 4,
            prompt: "Which sport does the boy not do any more?",
            correctAnswer: "A",
            explanation:
              "Bạn nam cho biết đã bỏ bóng rổ ('given that up'), hiện chơi bóng bàn và tham gia đội khúc côn cầu của trường.",
            options: [
              { label: "A", text: "Basketball" },
              { label: "B", text: "Hockey" },
              { label: "C", text: "Table tennis" },
            ],
          },
          {
            id: "l1_q5",
            number: 5,
            prompt: "Who has won the school poetry competition?",
            correctAnswer: "A",
            explanation:
              "Người thắng cuộc là Richard Ellis, mặc áo sơ mi và thắt cà vạt đi học, tóc dài tới vai/xoăn nhẹ (khác với bạn tóc ngắn chải gọn bên phải và bạn mặc áo hoodie ở giữa).",
            options: [
              { label: "A", text: "Boy in shirt and tie with shoulder-length hair" },
              { label: "B", text: "Boy in hoodie and jeans" },
              { label: "C", text: "Boy in shirt and tie with short neat hair" },
            ],
          },
          {
            id: "l1_q6",
            number: 6,
            prompt: "Which programme is on TV next?",
            correctAnswer: "B",
            explanation:
              "Chương trình tiếp theo ngay sau đó là talk show / chat show của Larry Lane (phim tài liệu thiên nhiên chiếu sau, hòa nhạc cổ điển chiếu muộn hơn sau bản tin).",
            options: [
              { label: "A", text: "Nature documentary (giraffes)" },
              { label: "B", text: "Chat show / talk show" },
              { label: "C", text: "Classical music concert" },
            ],
          },
          {
            id: "l1_q7",
            number: 7,
            prompt: "What present is the girl going to buy for her mum’s birthday?",
            correctAnswer: "C",
            explanation:
              "Bố đã mua vòng cổ, anh/em trai nhận mua hoa, còn cô gái sẽ ghé tiệm sách gần lớp khiêu vũ để mua cuốn sách mẹ nhắc hôm qua.",
            options: [
              { label: "A", text: "Bouquet of flowers" },
              { label: "B", text: "Beaded necklace" },
              { label: "C", text: "Book" },
            ],
          },
        ],
      },
      {
        partTitle: "Part 2",
        layout: "choice-list",
        instruction:
          "Questions 8-13. You will listen to a news report about two environmental projects. For each question, click the correct answer.",
        audioUrl: "/audio/test-01/l-part2.mp3",
        questions: [
          {
            id: "l2_q8",
            number: 8,
            prompt: "What percentage of the Earth’s land is desert?",
            correctAnswer: "C",
            explanation: "Gần 30% diện tích đất liền trên Trái Đất là sa mạc ('Nearly 30%').",
            options: [
              { label: "A", text: "Nearly 33%." },
              { label: "B", text: "Nearly 13%." },
              { label: "C", text: "Nearly 30%." },
            ],
          },
          {
            id: "l2_q9",
            number: 9,
            prompt: "Why did the Chinese start planning The Green Wall?",
            correctAnswer: "C",
            explanation:
              "Ngăn chặn sa mạc Gobi mở rộng tiến về phía các thành phố miền Bắc Trung Quốc.",
            options: [
              { label: "A", text: "To stop soil erosion in the cities" },
              { label: "B", text: "To prevent floods in the cities" },
              { label: "C", text: "To stop the desert growing towards the cities" },
            ],
          },
          {
            id: "l2_q10",
            number: 10,
            prompt: "How many trees are there in the wall now?",
            correctAnswer: "B",
            explanation: "Hiện tại bức tường rừng này có khoảng 66 tỷ cây xanh ('66 billion trees').",
            options: [
              { label: "A", text: "45 billion." },
              { label: "B", text: "66 billion." },
              { label: "C", text: "100 billion." },
            ],
          },
          {
            id: "l2_q11",
            number: 11,
            prompt: "How many countries are working together on the wall in Africa?",
            correctAnswer: "C",
            explanation: "Có 20 quốc gia châu Phi ('Twenty African countries') cùng tham gia dự án.",
            options: [
              { label: "A", text: "12" },
              { label: "B", text: "22" },
              { label: "C", text: "20" },
            ],
          },
          {
            id: "l2_q12",
            number: 12,
            prompt: "What will the new forest stop the desert doing?",
            correctAnswer: "B",
            explanation:
              "Cánh rừng mới sẽ ngăn sa mạc phá hủy nhà cửa và trang trại ('destroying people's homes and farms').",
            options: [
              { label: "A", text: "Degrading land" },
              { label: "B", text: "Destroying homes and farms" },
              { label: "C", text: "From spreading" },
            ],
          },
          {
            id: "l2_q13",
            number: 13,
            prompt: "How big will the forest across the Sahara be?",
            correctAnswer: "A",
            explanation: "Dải rừng rộng khoảng 15 km và dài 7.775 km.",
            options: [
              { label: "A", text: "About 15km wide and 7775 km long" },
              { label: "B", text: "About 15km wide and 7715 km long" },
              { label: "C", text: "About 50km wide and 7715 km long" },
            ],
          },
        ],
      },
      {
        partTitle: "Part 3",
        layout: "split",
        instruction:
          "Questions 14-20. You will hear a part of training session for people who are going to work as sale assistants in a large shop. For each question, click the correct answer.",
        audioUrl: "/audio/test-01/l-part3.mp3",
        notesTitle: "TRAINING SESSION FOR NEW SALES ASSISTANTS",
        notesLines: [
          "The training manager is called Mandy (14) .................. .",
          "New assistants will work on the (15) .................. floor.",
          "Part-time workers have a rest day on (16) .................. every week.",
          "Workers who live in the town can use the store’s (17) .................. service for free, but they have to pay a (18) .................. fee for car parking.",
          "Each staff will get a discount which is (19) .................. % and cannot be used to (20) .................. .",
        ],
        questions: [
          {
            id: "l3_q14",
            number: 14,
            prompt: "Training manager surname:",
            correctAnswer: "B",
            explanation:
              "Trong bài nghe, người quản lý đánh vần tên mình là 'My name's Mandy Hickets, that's H-I-C-K-E-T-S'.",
            options: [
              { label: "A", text: "Heckets" },
              { label: "B", text: "Hickets" },
              { label: "C", text: "Hickers" },
            ],
          },
          {
            id: "l3_q15",
            number: 15,
            prompt: "Floor for new assistants:",
            correctAnswer: "B",
            explanation:
              "Tầng cao nhất là nhà kho, tầng 1 bán quần áo, còn nhân viên mới sẽ làm việc ở tầng trệt ('and the ground floor, where you'll work').",
            options: [
              { label: "A", text: "First" },
              { label: "B", text: "Ground" },
              { label: "C", text: "Top" },
            ],
          },
          {
            id: "l3_q16",
            number: 16,
            prompt: "Weekly rest day for part-time workers:",
            correctAnswer: "B",
            explanation:
              "Nhân viên bán thời gian làm việc từ thứ Hai đến thứ Bảy và ngày nghỉ cố định hàng tuần là thứ Năm ('Your rest day is Thursday').",
            options: [
              { label: "A", text: "Tuesday" },
              { label: "B", text: "Thursday" },
              { label: "C", text: "Friday" },
            ],
          },
          {
            id: "l3_q17",
            number: 17,
            prompt: "Free transport service:",
            correctAnswer: "B",
            explanation:
              "Cửa hàng cung cấp dịch vụ xe buýt miễn phí ('we also operate a bus service for those nearby. There's no charge for this').",
            options: [
              { label: "A", text: "Train" },
              { label: "B", text: "Bus" },
              { label: "C", text: "Car park" },
            ],
          },
          {
            id: "l3_q18",
            number: 18,
            prompt: "Car parking fee period:",
            correctAnswer: "C",
            explanation:
              "Nhân viên đi ô tô phải trả một khoản phí gửi xe hàng tuần ('a small weekly fee for car parking').",
            options: [
              { label: "A", text: "Daily" },
              { label: "B", text: "Monthly" },
              { label: "C", text: "Weekly" },
            ],
          },
          {
            id: "l3_q19",
            number: 19,
            prompt: "Staff discount rate:",
            correctAnswer: "C",
            explanation: "Mức giảm giá dành cho nhân viên cửa hàng là 20% ('receive a 20% discount').",
            options: [
              { label: "A", text: "25%" },
              { label: "B", text: "30%" },
              { label: "C", text: "20%" },
            ],
          },
          {
            id: "l3_q20",
            number: 20,
            prompt: "Discount restriction:",
            correctAnswer: "C",
            explanation:
              "Thẻ giảm giá nhân viên không áp dụng cho các mặt hàng đang giảm giá ('cannot be used to buy things on sale').",
            options: [
              { label: "A", text: "Buy food" },
              { label: "B", text: "Have hair cut" },
              { label: "C", text: "Buy things on sale" },
            ],
          },
        ],
      },
    ],

    reading: [
      {
        partTitle: "Part 1",
        layout: "notice-list",
        instruction: "Questions 1-5. Read each short notice or message and choose A, B, or C.",
        questions: [
          {
            id: "r1_q1",
            number: 1,
            noticeText: "CUSTOMER NOTICE: This lift is to be used for emergency purposes only.",
            correctAnswer: "C",
            explanation:
              "Biển báo ghi 'This lift is to be used for emergency purposes only', đồng nghĩa với việc được dùng thang máy khi có tình huống khẩn cấp.",
            options: [
              { label: "A", text: "Customers are never allowed to use this lift." },
              { label: "B", text: "Only staff can use this lift for emergency reasons." },
              { label: "C", text: "You may use this lift if there is an emergency." },
            ],
          },
          {
            id: "r1_q2",
            number: 2,
            noticeText:
              "To Sarah: I saw that English book you wanted in the library, so I borrowed it for you. I'm not going to be in our lesson this afternoon, so I've given it to John. — Lily",
            correctAnswer: "B",
            explanation:
              "Lily chiều nay không đi học buổi chiều nên đã gửi sách cho John để John đưa lại cho Sarah.",
            options: [
              { label: "A", text: "This afternoon English lesson's cancelled." },
              { label: "B", text: "John is going to give Sarah a book today." },
              { label: "C", text: "Lily needs the English book this afternoon." },
            ],
          },
          {
            id: "r1_q3",
            number: 3,
            noticeText:
              "Sorry, I can't make it to band practice until 7. Go ahead and start without me. — Sam",
            correctAnswer: "C",
            explanation:
              "Sam nhắn 7 giờ mới tới buổi tập nhạc được và bảo nhóm cứ bắt đầu trước, nghĩa là Sam sẽ đến muộn.",
            options: [
              { label: "A", text: "Band practice is going to start later than planned." },
              { label: "B", text: "Sam wants to change the time of band practice." },
              { label: "C", text: "Sam is going to be late for band practice." },
            ],
          },
          {
            id: "r1_q4",
            number: 4,
            noticeText: "ATTENTION CYCLISTS: Please step off your bikes. Use the pedestrian crossing.",
            correctAnswer: "B",
            explanation:
              "Biển báo yêu cầu người đi xe đạp xuống xe và qua đường ở lối dành cho người đi bộ, tức là phải dắt bộ qua đường.",
            options: [
              { label: "A", text: "Pedestrians should be careful of bicycles." },
              { label: "B", text: "Cyclists must cross the road on foot." },
              { label: "C", text: "Cyclists should put their bikes at the pedestrian crossing." },
            ],
          },
          {
            id: "r1_q5",
            number: 5,
            noticeText:
              "Bag containing wallet and photos found in shop. Call the manager on: 0321 0110.",
            correctAnswer: "B",
            explanation:
              "Thông báo tìm thấy túi có ví và ảnh ở cửa hàng, nghĩa là có người đã để quên túi tại cửa hàng.",
            options: [
              { label: "A", text: "The manager wants to know who found the bag in the shop." },
              { label: "B", text: "Someone has left a bag with a wallet and some photos in a shop." },
              { label: "C", text: "The owner of a lost bag has left their contact number in a shop." },
            ],
          },
        ],
      },
      {
        partTitle: "Part 2",
        layout: "split",
        instruction:
          "Questions 6-10. Read the text below. For each question, mark the correct letter A, B, C or D.",
        passageTitle: "Nature and Everyday Life",
        passageParagraphs: [
          "How do you feel about nature? After spending hours indoors, do you often like going outside for a walk? Or if you work for hours at your office desk, do you feel better when you take a break and visit your local park? Most people think that nature is good for us; it is good for our bodies and good for our brains. However, humans are spending more time inside and less time outside. For example, the number of visitors to Canada’s national parks is getting lower every year. And in countries such as the USA, only 10% of teenagers spend time outside every day. Many doctors feel that this is a problem in the twenty-first century, and that is making our physical health worse.",
          "As a result, some doctors are studying the connection between nature and health: one example of this is the work of Dr Matilda van den Bosch in Sweden. The doctor gave people a maths test. During their test, their heart rate was faster. After the test, one group of people sat in a 3D-virtual-reality room for fifteen minutes with pictures and sounds of nature. Their heart rates were slower than people in the other group. The virtual contact with nature helped them feel more relaxed. Another good example of how nature is good for health comes from Canada. In Toronto, researchers studied about 31,000 people living in cities. Overall, they found that healthier people lived near parks.",
          "Because of studies like these, some countries and cities want nature to be part of people’s everyday life. In Dubai, for example, there are plans for a new shopping mall with a large garden so shoppers can relax outside with trees, plants and water. In some countries, such as Switzerland, “forest schools” are popular, schoolchildren study their subjects in the forests and do lots of exercise outside. And South Korea is another good example: it has new forests near its cities and around 13 million people visit these forests every year. So, after building cities so long, it’s now time to start rebuilding nature.",
        ],
        questions: [
          {
            id: "r2_q6",
            number: 6,
            prompt: "What is the best title for the article?",
            correctAnswer: "A",
            explanation:
              "Toàn bài nêu thực trạng ít ra ngoài và các ví dụ đưa thiên nhiên vào cuộc sống đô thị hiện đại.",
            options: [
              { label: "A", text: "Making nature part of city life." },
              { label: "B", text: "Nature is good for you." },
              { label: "C", text: "How much time we spend outdoors." },
              { label: "D", text: "Studies by doctors." },
            ],
          },
          {
            id: "r2_q7",
            number: 7,
            prompt: "What is the main change in how people spend their time?",
            correctAnswer: "B",
            explanation:
              "Đoạn 1 nêu rõ: 'However, humans are spending more time inside and less time outside.'",
            options: [
              { label: "A", text: "People are going to more national parks now." },
              { label: "B", text: "People are spending less time outdoors." },
              { label: "C", text: "People are spending less time with their family." },
              { label: "D", text: "People are spending more time using social media." },
            ],
          },
          {
            id: "r2_q8",
            number: 8,
            prompt: "As for some doctors, what is the connection between health and nature?",
            correctAnswer: "A",
            explanation:
              "Tiếp xúc với thiên nhiên giúp nhịp tim chậm lại, thư giãn hơn và người sống gần công viên khỏe mạnh hơn.",
            options: [
              { label: "A", text: "Nature makes people more relaxed and healthier." },
              { label: "B", text: "Nature is bad for people's health." },
              { label: "C", text: "Nature makes people's heart rate faster." },
              { label: "D", text: "Nature helps people more concentrated." },
            ],
          },
          {
            id: "r2_q9",
            number: 9,
            prompt: "In Toronto, where did healthier people live?",
            correctAnswer: "A",
            explanation:
              "Cuối đoạn 2 nêu: 'In Toronto, researchers studied about 31,000 people living in cities. Overall, they found that healthier people lived near parks.'",
            options: [
              { label: "A", text: "Near parks." },
              { label: "B", text: "Near gardens." },
              { label: "C", text: "In communities with many trees." },
              { label: "D", text: "In cities." },
            ],
          },
          {
            id: "r2_q10",
            number: 10,
            prompt: "What are they going to build in Dubai?",
            correctAnswer: "B",
            explanation:
              "Đoạn 3 nêu kế hoạch ở Dubai xây trung tâm thương mại có khu vườn lớn với cây xanh và mặt nước để khách thư giãn ngoài trời.",
            options: [
              { label: "A", text: "New forests for people to relax in." },
              { label: "B", text: "A new shopping centre with lots of trees and plants outside." },
              { label: "C", text: "A forest school for children." },
              { label: "D", text: "A new shopping centre with an outdoor gym." },
            ],
          },
        ],
      },
      {
        partTitle: "Part 3",
        type: "cloze",
        layout: "split",
        instruction:
          "Questions 11-20. Read the text below, choose the correct word for each space (A, B, C or D).",
        passageTitle: "SAVED BY DOLPHIN",
        passageParagraphs: [
          "I’ve always loved the sea, and I started surfing when I was five years old. I live near the beach in California, (11) ______ I try to get out on the waves every day.",
          "Two months ago, I went surfing alone. It was a warm, windy day with some good waves. I was resting on my board and watching a group of bottlenose dolphins playing in the surf a short distance away, when suddenly a great white shark (12) ______ . It was huge, but it moved so fast that I didn’t see it coming.",
          "The shark tried to bite me, but it couldn’t get its teeth around me and the board. It tore a big chunk out of the board, (13) ______ I wasn’t hurt that time. Then the shark came at me again. This time, it bit my leg and pulled me (14) ______ my surfboard. I stayed calm even though I knew the next bite was probably seconds away. But the next bite never came. I looked up and saw the bottlenose dolphins swimming around me. (15) ______ formed a circle around me and my surfboard, so the shark couldn’t get near me. I was amazed. It was like something out of a film.",
          "I knew a lot of stories about dolphins helping humans, but I never really believed them (16) ______ it happened to me. Dolphins are very intelligent and they knew what to do to help me stay safe. They stayed close to me until I (17) ______ to get back on my board and catch a wave back to the shore, where I collapsed with relief. Someone who was at the beach called an ambulance, and I was (18) ______ to hospital.",
          "Six weeks (19) ______ I was back on my surfboard. I won’t give up my favourite activity. I’m not angry with the shark. I know I was in his home. And he was protecting (20) ______ . I’ll always be grateful to the dolphins. They saved my life.",
        ],
        questions: [
          {
            id: "r3_q11",
            number: 11,
            correctAnswer: "D",
            explanation:
              "Liên từ chỉ kết quả 'so' (vì vậy): sống gần bãi biển ở California nên cố gắng ra lướt sóng mỗi ngày.",
            options: [
              { label: "A", text: "though" },
              { label: "B", text: "even" },
              { label: "C", text: "because" },
              { label: "D", text: "so" },
            ],
          },
          {
            id: "r3_q12",
            number: 12,
            correctAnswer: "B",
            explanation:
              "Hành động đang diễn ra trong quá khứ thì có sự việc bất ngờ xen vào: dùng quá khứ đơn 'appeared' (xuất hiện).",
            options: [
              { label: "A", text: "was appearing" },
              { label: "B", text: "appeared" },
              { label: "C", text: "happened" },
              { label: "D", text: "was happening" },
            ],
          },
          {
            id: "r3_q13",
            number: 13,
            correctAnswer: "D",
            explanation:
              "Liên từ nối mệnh đề tương phản trong cùng câu: 'but' (nhưng — cắn vỡ ván nhưng chưa bị thương lúc đó).",
            options: [
              { label: "A", text: "as" },
              { label: "B", text: "however" },
              { label: "C", text: "for" },
              { label: "D", text: "but" },
            ],
          },
          {
            id: "r3_q14",
            number: 14,
            correctAnswer: "B",
            explanation:
              "Cụm giới từ/động từ 'pull someone off (a surfboard)': kéo bật/ngã khỏi ván lướt sóng.",
            options: [
              { label: "A", text: "over" },
              { label: "B", text: "off" },
              { label: "C", text: "along" },
              { label: "D", text: "down" },
            ],
          },
          {
            id: "r3_q15",
            number: 15,
            correctAnswer: "A",
            explanation:
              "Đại từ chủ ngữ số nhiều 'they' thay thế cho 'the bottlenose dolphins'.",
            options: [
              { label: "A", text: "they" },
              { label: "B", text: "it" },
              { label: "C", text: "we" },
              { label: "D", text: "them" },
            ],
          },
          {
            id: "r3_q16",
            number: 16,
            correctAnswer: "A",
            explanation:
              "Cấu trúc 'never really believed them until...': chưa bao giờ tin cho tới khi tự trải nghiệm.",
            options: [
              { label: "A", text: "until" },
              { label: "B", text: "since" },
              { label: "C", text: "when" },
              { label: "D", text: "for" },
            ],
          },
          {
            id: "r3_q17",
            number: 17,
            correctAnswer: "D",
            explanation:
              "Cấu trúc 'manage to V' (xoay xở/cố gắng làm được việc khó); 'succeeded' đi với 'in + V-ing', 'could' không đi với 'to'.",
            options: [
              { label: "A", text: "succeeded" },
              { label: "B", text: "could" },
              { label: "C", text: "went" },
              { label: "D", text: "managed" },
            ],
          },
          {
            id: "r3_q18",
            number: 18,
            correctAnswer: "D",
            explanation:
              "Bị động quá khứ đơn 'was taken to hospital' (được đưa tới bệnh viện).",
            options: [
              { label: "A", text: "took" },
              { label: "B", text: "drove" },
              { label: "C", text: "drive" },
              { label: "D", text: "taken" },
            ],
          },
          {
            id: "r3_q19",
            number: 19,
            correctAnswer: "A",
            explanation: "Cấu trúc khoảng thời gian + 'later': 'Six weeks later' (sáu tuần sau đó).",
            options: [
              { label: "A", text: "later" },
              { label: "B", text: "before" },
              { label: "C", text: "then" },
              { label: "D", text: "after" },
            ],
          },
          {
            id: "r3_q20",
            number: 20,
            correctAnswer: "D",
            explanation:
              "Đại từ tân ngữ số ít 'it' thay thế cho 'his home' (nơi ở/lãnh thổ của cá mập).",
            options: [
              { label: "A", text: "them" },
              { label: "B", text: "him" },
              { label: "C", text: "me" },
              { label: "D", text: "it" },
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
          "Rewrite the following sentences using the cue words so that the second sentence has the same meaning with the first one.",
        example: {
          source: "This book was written by Minh.",
          target: "Minh is the writer of this book.",
        },
        questions: [
          {
            id: "w1_q1",
            number: 1,
            sourceSentence: "Travelling by cars is safer than travelling by motorbike.",
            prefix: "Travelling by motorbike is",
            suffix: "travelling by cars.",
            sampleAnswer: "not as safe as",
            acceptedAnswers: ["less safe than", "not so safe as"],
          },
          {
            id: "w1_q2",
            number: 2,
            sourceSentence: "I started learning English when I was in Grade 3.",
            prefix: "I have",
            suffix: "Grade 3.",
            sampleAnswer: "learnt English since",
            acceptedAnswers: ["learned English since", "been learning English since"],
          },
          {
            id: "w1_q3",
            number: 3,
            sourceSentence: "They have a daughter. She is a doctor.",
            prefix: "They have",
            suffix: "doctor.",
            sampleAnswer: "a daughter who is a",
            acceptedAnswers: ["a daughter that is a"],
          },
          {
            id: "w1_q4",
            number: 4,
            sourceSentence: "People use public transport a lot in my country.",
            prefix: "Public transport",
            suffix: "in my country.",
            sampleAnswer: "is used a lot",
          },
          {
            id: "w1_q5",
            number: 5,
            sourceSentence: "Don’t sit outside in the sun for a long time, or you will get sunburnt.",
            prefix: "If you",
            suffix: ", you will get sunburnt.",
            sampleAnswer: "sit outside in the sun for a long time",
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
            "You were not able to meet your friend yesterday to go on a picnic together.",
          prompt: "Write a short note to your friend. In your note, you should:",
          bullets: [
            "apologise for not meeting your friend",
            "explain why you could not meet your friend",
            "suggest when to meet next",
          ],
          wordLimitText: "Write 35 - 45 words on your answer sheet.",
        },
      },
    ],

    speaking: [
      {
        title: "Part 1: Social Interaction (2 phút)",
        questions: [
          "1. How do you usually spend your free time?",
          "2. How often do you do exercise?",
          "3. Are you reading any good books at the moment?",
          "4. Where are you planning to go this year?",
        ],
      },
      {
        title: "Part 2: Topic Discussion (5 phút)",
        questions: [
          "Talk about an effective activity to keep fit.",
          "What it is",
          "Why it is effective",
          "How you like it",
        ],
      },
    ],
  },
};
