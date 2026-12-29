/* =====================================================================
   IMPOSTER ARENA — DATABASE (offline + online)
   ===================================================================== */

export const DIFFICULTIES = [
  { id: 'easy', label: 'Easy', desc: 'Super famous names everyone knows.' },
  { id: 'medium', label: 'Medium', desc: 'Popular, but a little less obvious.' },
  { id: 'hard', label: 'Hard', desc: 'Supporting characters & lesser-known stars.' },
  { id: 'expert', label: 'Expert', desc: 'Obscure names and look-alike pairs.' },
];

export const CATEGORIES = {
  naruto: {
    id: 'naruto', name: 'Naruto', icon: '🍥', tagline: 'Ninja World',
    hint: 'A shinobi from the Elemental Nations',
    tiers: {
      easy: [
        "Naruto Uzumaki", "Sasuke Uchiha", "Sakura Haruno", "Kakashi Hatake",
        "Itachi Uchiha", "Madara Uchiha", "Obito Uchiha", "Hashirama Senju",
        "Minato Namikaze", "Kushina Uzumaki", "Jiraiya", "Tsunade",
        "Orochimaru", "Hiruzen Sarutobi", "Shikamaru Nara", "Hinata Hyuga",
        "Rock Lee", "Gaara", "Killer Bee", "Kisame Hoshigaki", "Nagato",
        "Kaguya Otsutsuki", "Boruto Uzumaki"
      ],
      medium: [
        "Tobirama Senju", "Choji Akimichi", "Ino Yamanaka", "Neji Hyuga",
        "Might Guy", "Tenten", "Temari", "Kankuro", "Zabuza Momochi", "Haku",
        "Deidara", "Sasori", "Hidan", "Kakuzu", "Konan", "Yahiko",
        "Kabuto Yakushi", "Danzo Shimura", "Shisui Uchiha", "Fugaku Uchiha",
        "Mikoto Uchiha", "Karin", "Suigetsu Hozuki", "Jugo",
        "Hagoromo Otsutsuki", "Indra Otsutsuki", "Asura Otsutsuki",
        "Sarada Uchiha", "Mitsuki", "Kawaki", "Himawari Uzumaki",
        "Shino Aburame", "Kiba Inuzuka", "Akamaru", "Asuma Sarutobi",
        "Kurenai Yuhi", "Iruka Umino", "Sai", "Rin Nohara", "Ibiki Morino",
        "Menma Uzumaki"
      ],
      hard: [
        "Darui", "Onoki", "Mei Terumi", "Kimimaro", "Momoshiki Otsutsuki",
        "Kinshiki Otsutsuki", "Urashiki Otsutsuki", "Koji Kashin", "Yamato",
        "Anko Mitarashi", "Shizune", "Genma Shiranui", "Hayate Gekko",
        "Chiyo Rasa", "Yugito Nii", "Roshi", "Utakata", "Fuu", "Mifune",
        "Hanzo", "Sakumo Hatake", "Izuna Uchiha", "Tayuya", "Kidomaru",
        "Jirobo", "Dosu Kinuta", "Zaku Abumi", "Inojin Yamanaka",
        "Shikadai Nara", "Chocho Akimichi"
      ],
      expert: [
        "Hamura Otsutsuki", "Shibai Otsutsuki", "Delta", "Code", "Eida",
        "Daemon", "Yagura Karatachi", "Han", "Sakon", "Ukon", "Kin Tsuchi",
        "Mirai Sarutobi", "Shinki", "Sumire Kakei", "Wasabi Izuno",
        "Namida Suzumeno"
      ],
    },
  },
  cricket: {
    id: 'cricket', name: 'Cricket', icon: '🏏', tagline: 'Stadium Legends',
    hint: 'A cricketer who played at the international level',
    tiers: {
      easy: [
        "Virat Kohli", "Rohit Sharma", "MS Dhoni", "Sachin Tendulkar",
        "Sourav Ganguly", "Rahul Dravid", "Yuvraj Singh", "Gautam Gambhir",
        "Hardik Pandya", "Jasprit Bumrah", "Ravindra Jadeja",
        "Ravichandran Ashwin", "Rishabh Pant", "Suryakumar Yadav",
        "Harbhajan Singh", "Anil Kumble", "Virender Sehwag", "Kapil Dev",
        "Sunil Gavaskar", "AB de Villiers", "Chris Gayle", "David Warner",
        "Steve Smith", "Joe Root", "Ben Stokes", "James Anderson",
        "Adam Gilchrist", "Ricky Ponting", "Shane Warne",
        "Muttiah Muralitharan", "Lasith Malinga", "Shakib Al Hasan",
        "Babar Azam", "Wasim Akram", "Shoaib Akhtar", "Shahid Afridi",
        "Brian Lara", "Viv Richards", "Dale Steyn", "Rashid Khan",
        "Andrew Flintoff", "Kevin Pietersen"
      ],
      medium: [
        "Suresh Raina", "Mohammed Shami", "KL Rahul", "Shubman Gill",
        "Kane Williamson", "Glenn Maxwell", "Mitchell Starc", "Pat Cummins",
        "Travis Head", "Brett Lee", "Kumar Sangakkara",
        "Jacques Kallis", "Quinton de Kock", "Faf du Plessis",
        "Hashim Amla", "Trent Boult", "Brendon McCullum", "Jofra Archer",
        "Jos Buttler", "Harry Brook", "Kagiso Rabada", "Aiden Markram",
        "Heinrich Klaasen", "David Miller", "Shane Watson",
        "Matthew Hayden", "Michael Clarke", "Sanath Jayasuriya",
        "Mohammad Rizwan", "Shaheen Afridi", "Mahela Jayawardene",
        "Angelo Mathews", "Mushfiqur Rahim", "Chaminda Vaas",
        "Daniel Vettori", "Tim Southee", "Kusal Mendis"
      ],
      hard: [
        "Kuldeep Yadav", "Yuzvendra Chahal", "Shreyas Iyer", "Sanju Samson",
        "Ishan Kishan", "Axar Patel", "Bhuvneshwar Kumar", "Zaheer Khan",
        "VVS Laxman", "Mohammad Nabi", "Saeed Anwar",
        "Tillakaratne Dilshan"
      ],
      expert: [
        "Krunal Pandya", "Mohammed Siraj", "Washington Sundar",
        "Irfan Pathan", "Yusuf Pathan", "Dinesh Karthik", "Robin Uthappa",
        "Ruturaj Gaikwad", "Abhishek Sharma", "Tilak Varma", "Rinku Singh",
        "Nitish Kumar Reddy", "Arshdeep Singh", "Varun Chakravarthy",
        "Ross Taylor", "Michael Hussey", "Eoin Morgan", "Misbah-ul-Haq",
        "Inzamam-ul-Haq", "Martin Guptill", "Daryl Mitchell",
        "Pathum Nissanka", "Dimuth Karunaratne", "Dinesh Chandimal",
        "Tamim Iqbal", "Mustafizur Rahman", "Litton Das", "Morne Morkel",
        "Shoaib Malik"
      ],
    },
  },
  tollywood: {
    id: 'tollywood', name: 'Tollywood', icon: '🎬', tagline: 'Telugu Cinema',
    hint: 'A star or director of Telugu cinema',
    tiers: {
      easy: [
        "Chiranjeevi", "Pawan Kalyan", "Mahesh Babu", "Allu Arjun", "Jr NTR",
        "Ram Charan", "Prabhas", "Nani", "Vijay Deverakonda", "Nagarjuna",
        "Venkatesh", "Mohan Babu", "Brahmanandam", "Prakash Raj",
        "Vijay Sethupathi",
        "Samantha Ruth Prabhu", "Anushka Shetty", "Rashmika Mandanna",
        "Pooja Hegde", "Kajal Aggarwal", "Tamannaah Bhatia", "Sai Pallavi",
        "Keerthy Suresh", "Nayanthara", "Trisha Krishnan",
        "SS Rajamouli", "Sukumar", "Trivikram Srinivas",
        "Sandeep Reddy Vanga", "Puri Jagannadh"
      ],
      medium: [
        "Ravi Teja", "Balakrishna", "Akhil Akkineni", "Nithiin", "Gopichand",
        "Adivi Sesh", "Naveen Polishetty", "Sudheer Babu", "Siddhu Jonnalagadda",
        "Kalyan Ram", "Jagapathi Babu", "Srikanth", "Rajendra Prasad", "Sunil",
        "Ali", "Sundeep Kishan", "Murali Sharma", "Suman", "Rajasekhar",
        "Naga Chaitanya", "Varun Tej", "Sharwanand",
        "Sreeleela", "Shriya Saran", "Ramya Krishnan", "Mrunal Thakur",
        "Krithi Shetty", "Raashii Khanna", "Aishwarya Rajesh", "Anjali",
        "Anu Emmanuel", "Rakul Preet Singh", "Ileana D'Cruz",
        "Genelia D'Souza", "Hansika Motwani", "Amala Akkineni", "Vijayashanti",
        "Suhasini Maniratnam", "Anupama Parameswaran", "Madonna Sebastian",
        "Koratala Siva", "Prashanth Neel", "Boyapati Srinu",
        "Gautham Vasudev Menon", "Sekhar Kammula", "Anil Ravipudi",
        "Harish Shankar", "Nag Ashwin", "Venky Atluri", "Krish Jagarlamudi"
      ],
      hard: [
        "Ram Pothineni", "Manchu Manoj", "Kiran Abbavaram",
        "Bellamkonda Sai Sreenivas", "Raj Tarun", "Satyadev", "Tarun",
        "Vennela Kishore", "Suhas", "Priyadarshi", "Rahul Ramakrishna",
        "Rao Ramesh", "Posani Krishna Murali", "Subbaraju", "Ajay",
        "Raghu Babu", "Brahmaji", "Tanikella Bharani", "Nandamuri Harikrishna",
        "Naga Shaurya",
        "Nivetha Thomas", "Lavanya Tripathi", "Mehreen Pirzada",
        "Ritika Nayak", "Eesha Rebba", "Ritu Varma", "Faria Abdullah",
        "Catherine Tresa", "Regina Cassandra", "Soundarya", "Bhumika Chawla",
        "Neha Shetty", "Divyansha Kaushik", "Manasa Varanasi",
        "Vamshi Paidipally", "Vivek Athreya", "Hanu Raghavapudi", "Maruthi",
        "Chandoo Mondeti", "Sailesh Kolanu", "Tharun Bhascker", "Deva Katta",
        "Buchi Babu Sana"
      ],
      expert: [
        "Vaisshnav Tej", "Sai Dharam Tej", "Sree Vishnu", "Vishnu Manchu",
        "Vishwak Sen", "Anand Deverakonda", "Naresh Vijay",
        "Allari Naresh", "Avasarala Srinivas", "Srinivas Reddy",
        "Nandamuri Mokshagna", "Srikanth Odela"
      ],
    },
  },
};

export const GAME_MODES = [
  { id: 'classic', name: 'Classic', icon: '🕵️', desc: 'One imposter hides among the crew.', imposters: 1, categories: 'pick' },
  { id: 'double', name: 'Double Imposter', icon: '👥', desc: 'Two imposters are hiding. Trust less.', imposters: 2, categories: 'pick' },
  { id: 'triple', name: 'Triple Imposter', icon: '🔥', desc: 'Three imposters! Needs at least 7 players.', imposters: 3, categories: 'pick' },
  { id: 'random', name: 'Random Category', icon: '🎲', desc: 'The arena rolls a random category every game.', categories: 'random' },
  { id: 'naruto', name: 'Naruto Only', icon: '🍥', desc: 'Only ninjas from the Naruto universe.', categories: 'fixed', fixed: 'naruto' },
  { id: 'cricket', name: 'Cricket Only', icon: '🏏', desc: 'Only cricket legends from around the world.', categories: 'fixed', fixed: 'cricket' },
  { id: 'tollywood', name: 'Tollywood Only', icon: '🎬', desc: 'Only stars and directors of Telugu cinema.', categories: 'fixed', fixed: 'tollywood' },
  { id: 'expert', name: 'Expert Mode', icon: '🧠', desc: 'Obscure names, look-alike pairs, zero imposter hints.', difficulty: 'expert', hints: false, categories: 'pick' },
  { id: 'custom', name: 'Custom Mode', icon: '🛠️', desc: 'Mix categories, imposters, timer and hints your way.', categories: 'multi' },
  { id: 'reverse', name: 'Reverse Imposter', icon: '🔄', desc: 'Only the insider knows the secret. Crew only know the category!', reverse: true, categories: 'pick' },
];

/* =====================================================================
   SIMPLE DATABASE FOR ONLINE MODE (from imposter_arena)
   ===================================================================== */
export const GAME_DATABASE = {
  naruto: {
    easy: ["Naruto Uzumaki","Sasuke Uchiha","Sakura Haruno","Kakashi Hatake","Hinata Hyuga","Gaara","Itachi Uchiha","Jiraiya","Tsunade","Orochimaru","Rock Lee","Might Guy","Shikamaru Nara","Neji Hyuga","Boruto Uzumaki","Sarada Uchiha"],
    medium: ["Minato Namikaze","Kushina Uzumaki","Hashirama Senju","Madara Uchiha","Obito Uchiha","Killer Bee","Temari","Kankuro","Shino Aburame","Kiba Inuzuka","Ino Yamanaka","Choji Akimichi","Tenten","Konan","Nagato","Yahiko","Kabuto Yakushi","Mitsuki"],
    hard: ["Tobirama Senju","Hiruzen Sarutobi","Danzo Shimura","Shisui Uchiha","Fugaku Uchiha","Mikoto Uchiha","Zabuza Momochi","Haku","Kisame Hoshigaki","Deidara","Sasori","Hidan","Kakuzu","Sai","Yamato","Anko Mitarashi","Kurenai Yuhi","Asuma Sarutobi"],
    expert: ["Kaguya Otsutsuki","Hagoromo Otsutsuki","Hamura Otsutsuki","Indra Otsutsuki","Asura Otsutsuki","Momoshiki Otsutsuki","Kinshiki Otsutsuki","Urashiki Otsutsuki","Koji Kashin","Delta","Code","Eida","Daemon","Shibai Otsutsuki","Izuna Uchiha","Rin Nohara","Sakumo Hatake","Kimimaro","Jugo","Suigetsu Hozuki","Karin"]
  },
  cricket: {
    easy: ["Virat Kohli","Rohit Sharma","MS Dhoni","Sachin Tendulkar","Jasprit Bumrah","Ravindra Jadeja","Hardik Pandya","Rishabh Pant","Shubman Gill","KL Rahul","AB de Villiers","Chris Gayle","David Warner","Glenn Maxwell"],
    medium: ["Suryakumar Yadav","Sanju Samson","Ishan Kishan","Shreyas Iyer","Axar Patel","Kuldeep Yadav","Yuzvendra Chahal","Mohammed Shami","Mohammed Siraj","Ravichandran Ashwin","Joe Root","Ben Stokes","Pat Cummins","Mitchell Starc","Babar Azam","Shaheen Afridi"],
    hard: ["Yuvraj Singh","Suresh Raina","Gautam Gambhir","Dinesh Karthik","Ruturaj Gaikwad","Tilak Varma","Rinku Singh","Abhishek Sharma","Washington Sundar","Bhuvneshwar Kumar","Kane Williamson","Steve Smith","Quinton de Kock","Faf du Plessis","Rashid Khan","Mohammad Rizwan","Travis Head","Jos Buttler","Harry Brook"],
    expert: ["Kapil Dev","Sunil Gavaskar","Anil Kumble","Virender Sehwag","Rahul Dravid","VVS Laxman","Sourav Ganguly","Zaheer Khan","Harbhajan Singh","Shane Warne","Ricky Ponting","Muttiah Muralitharan","Jacques Kallis","Brian Lara","Viv Richards","Wasim Akram","Shoaib Akhtar","Shahid Afridi","Dale Steyn","Adam Gilchrist","Brett Lee","Kumar Sangakkara","Mahela Jayawardene","Lasith Malinga","Shakib Al Hasan"]
  },
  tollywood: {
    easy: ["Prabhas","Allu Arjun","Mahesh Babu","Jr NTR","Ram Charan","Pawan Kalyan","Samantha Ruth Prabhu","Rashmika Mandanna","Pooja Hegde","SS Rajamouli"],
    medium: ["Nani","Vijay Deverakonda","Ravi Teja","Nagarjuna","Venkatesh","Chiranjeevi","Kajal Aggarwal","Tamannaah Bhatia","Sai Pallavi","Keerthy Suresh","Nayanthara","Sukumar","Trivikram Srinivas","Koratala Siva"],
    hard: ["Balakrishna","Naga Chaitanya","Akhil Akkineni","Varun Tej","Sai Dharam Tej","Sharwanand","Ram Pothineni","Nithiin","Gopichand","Anushka Shetty","Shriya Saran","Ramya Krishnan","Trisha Krishnan","Sandeep Reddy Vanga","Prashanth Neel","Sreeleela","Mrunal Thakur","Krithi Shetty"],
    expert: ["Jagapathi Babu","Srikanth","Rajendra Prasad","Brahmanandam","Sunil","Vennela Kishore","Ali","Prakash Raj","Murali Sharma","Boyapati Srinu","Puri Jagannadh","Vamshi Paidipally","Anil Ravipudi","Harish Shankar","Vivek Athreya","Nag Ashwin","Hanu Raghavapudi","Sekhar Kammula","Maruthi","Krish Jagarlamudi","Chandoo Mondeti","Sailesh Kolanu","Tharun Bhascker","Deva Katta","Srikanth Odela","Buchi Babu Sana"]
  }
};
