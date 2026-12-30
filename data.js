/* =====================================================================
   IMPOSTER ARENA — DATABASE (Naruto, Cricket, Tollywood, Bollywood,
   Pan India, TFI, Hollywood + Custom Words)
   ===================================================================== */

export const CUSTOM_CATEGORY_ID = 'custom';
export const MAX_CUSTOM_WORDS = 100;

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

  /* ================= NEW: BOLLYWOOD ================= */
  bollywood: {
    id: 'bollywood', name: 'Bollywood', icon: '🎥', tagline: 'Hindi Cinema',
    hint: 'A star or director of Hindi cinema',
    tiers: {
      easy: [
        "Shah Rukh Khan", "Salman Khan", "Aamir Khan", "Amitabh Bachchan",
        "Akshay Kumar", "Ajay Devgn", "Hrithik Roshan", "Ranbir Kapoor",
        "Ranveer Singh", "Shahid Kapoor", "Varun Dhawan", "Tiger Shroff",
        "Deepika Padukone", "Alia Bhatt", "Priyanka Chopra", "Katrina Kaif",
        "Kareena Kapoor", "Anushka Sharma", "Kriti Sanon", "Kiara Advani",
        "Madhuri Dixit", "Sridevi", "Raj Kapoor", "Dilip Kumar",
        "Rajesh Khanna", "Dev Anand", "Karan Johar", "Sanjay Leela Bhansali",
        "Rohit Shetty", "Farhan Akhtar"
      ],
      medium: [
        "Saif Ali Khan", "Abhishek Bachchan", "John Abraham", "Arjun Kapoor",
        "Siddharth Malhotra", "Aditya Roy Kapur", "Vicky Kaushal",
        "Ayushmann Khurrana", "Rajkummar Rao", "Kartik Aaryan",
        "Sunny Deol", "Bobby Deol", "Anil Kapoor", "Sanjay Dutt", "Jackie Shroff",
        "Nawazuddin Siddiqui", "Pankaj Tripathi", "Manoj Bajpayee",
        "Irrfan Khan", "Kay Kay Menon", "Sharman Joshi", "Aftab Shivdasani",
        "Rani Mukerji", "Preity Zinta", "Juhi Chawla", "Kajol", "Tabu",
        "Vidya Balan", "Kangana Ranaut", "Sonam Kapoor", "Sonakshi Sinha",
        "Jacqueline Fernandez", "Nargis Fakhri", "Disha Patani", "Janhvi Kapoor",
        "Ananya Panday", "Sara Ali Khan", "Tara Sutaria", "Nushrratt Bharuccha",
        "Rajkumar Hirani", "Zoya Akhtar", "Anurag Kashyap", "Vishal Bhardwaj",
        "Imtiaz Ali", "Kabir Khan", "Siddharth Anand", "Ali Abbas Zafar"
      ],
      hard: [
        "Randeep Hooda", "Jitendra Kumar", "Vijay Varma", "Dhairya Karwa",
        "Sobhita Dhulipala", "Radhika Apte", "Taapsee Pannu", "Bhumi Pednekar",
        "Neena Gupta", "Shabana Azmi", "Ratna Pathak Shah", "Dimple Kapadia",
        "Rekha", "Hema Malini", "Jaya Bachchan", "Sharmila Tagore", "Moushumi Chatterjee",
        "Farida Jalal", "Archana Puran Singh", "Razak Khan", "Paresh Rawal",
        "Rajpal Yadav", "Vijay Raaz", "Boman Irani", "Arshad Warsi", "Chunky Panday",
        "Shakti Kapoor", "Kader Khan", "Amrish Puri", "Om Puri", "Naseeruddin Shah",
        "Ashutosh Rana", "Mukesh Tiwari", "Asrani", "Amit Sadh", "Angad Bedi",
        "Rohit Saraf", "Ishaan Khatter", "Sanya Malhotra", "Fatima Sana Shaikh",
        "Shraddha Kapoor", "Ayesha Takia", "Konkona Sen Sharma"
      ],
      expert: [
        "Nitin Mukesh", "Sushant Singh Rajput", "Rajkummar Rao", "Vikrant Massey",
        "Pratik Gandhi", "Abhishek Banerjee", "Jaideep Ahlawat", "Adarsh Gourav",
        "Rohit Saraf", "Rasha Thadani", "Ibrahim Ali Khan", "Khushi Kapoor",
        "Shanaya Kapoor", "Suhana Khan", "Agastya Nanda", "Vedang Raina",
        "Mrunal Thakur", "Pooja Hegde", "Rakul Preet Singh", "Sonu Sood",
        "Rana Daggubati", "Prithviraj Sukumaran", "Dhanush", "Vijay Setupathi",
        "Fahadh Faasil", "Nithya Menen", "Sai Pallavi"
      ],
    },
  },

  /* ================= NEW: PAN INDIA MOVIES ================= */
  panindia: {
    id: 'panindia', name: 'Pan India Movies', icon: '🎬', tagline: 'Pan-Indian Blockbusters',
    hint: 'A pan-Indian film, character or filmmaker',
    tiers: {
      easy: [
        "Baahubali", "RRR", "KGF", "Kantara", "Pushpa", "Salaar",
        "Pathaan", "Jawan", "Animal", "Devara", "Kalki 2898 AD",
        "Vikram", "Ponniyin Selvan", "Leo", "Jailer",
        "Rajinikanth", "Kamal Haasan", "Prabhas", "Allu Arjun",
        "Yash", "Rishab Shetty", "Ajith Kumar", "Suriya"
      ],
      medium: [
        "Ponniyin Selvan", "Ponniyin Selvan 2", "Kantara", "777 Charlie",
        "Vikram Vedha", "Master", "Beast", "Coolie", "Indian 2",
        "KGF Chapter 2", "Pushpa 2", "Devara Part 1", "Salaar Part 1",
        "Kalki 2898 AD", "Baahubali 2", "RRR", "Vikram", "Jailer",
        "Vijay", "Rajinikanth", "Kamal Haasan", "Dhanush",
        "Suriya", "Ajith Kumar", "Prithviraj Sukumaran", "Mohanlal",
        "Fahadh Faasil", "Nayanthara", "Sai Pallavi", "Samantha",
        "Keerthy Suresh", "Trisha", "Rashmika Mandanna", "Pooja Hegde"
      ],
      hard: [
        "Vikrant Rona", "Ugramm", "Salaar Part 1", "Salaar: Cease Fire",
        "Jailer", "Leo", "Vettaiyan", "Kanguva", "Amaran",
        "Rocketry", "Soorarai Pottru", "The Family Man", "Asuran",
        "Karnan", "Pariyerum Perumal", "Jai Bhim", "Vada Chennai",
        "Maharaja", "Bramayugam", "Manjummel Boys", "2018",
        "Nayattu", "Minnal Murali", "Anuja", "Malayankunju",
        "Ponniyin Selvan", "Vikram", "Jailer", "Vettaiyan", "Amaran",
        "Sivakarthikeyan", "Vishal", "Arya", "Jayam Ravi", "R. Madhavan",
        "Siddharth", "Karthi", "Jiiva", "Bobby Deol", "Prakash Raj"
      ],
      expert: [
        "Kaithi", "Vikram", "Leo", "Jailer", "Kanguva", "Vettaiyan",
        "Salaar Part 1", "Devara Part 1", "Kalki 2898 AD", "Pushpa 2",
        "Animal", "Baahubali", "RRR", "KGF Chapter 1", "KGF Chapter 2",
        "Ponniyin Selvan", "Vikram Vedha", "Master", "Beast",
        "Indian 2", "Coolie", "Thug Life", "Vikram 2",
        "Amaran", "Ponniyin Selvan 2", "Soorarai Pottru", "Asuran",
        "Karnan", "Maharaja", "Manjummel Boys", "Bramayugam",
        "Malaikottai Vaaliban", "Barroz", "Marco", "Vikrant Rona",
        "Ugramm", "Ayyappanum Koshiyum", "Minnal Murali", "Jai Bhim",
        "Vada Chennai", "Pariyerum Perumal", "Kaithi", "Vikram Vedha"
      ],
    },
  },

  /* ================= NEW: TFI MOVIES ================= */
  tfi: {
    id: 'tfi', name: 'TFI Movies', icon: '🌟', tagline: 'Telugu Film Industry',
    hint: 'A Telugu film, actor or filmmaker',
    tiers: {
      easy: [
        "RRR", "Baahubali", "Baahubali 2", "Pushpa", "Pushpa 2",
        "Kalki 2898 AD", "Salaar Part 1", "Devara Part 1", "Animal",
        "Arjun Reddy", "Geetha Govindam", "Ala Vaikunthapurramuloo",
        "Jersey", "Kshanam", "Eega", "Magadheera", "Sye",
        "Nenokkadine", "1 Nenokkadine", "Chatrapathi", "Vikramarkudu",
        "Aravinda Sametha", "Rangasthalam", "Pushpa: The Rise"
      ],
      medium: [
        "Vakeel Saab", "Acharya", "Waltair Veerayya", "Veera Simha Reddy",
        "Bheemla Nayak", "Sarkaru Vaari Paata", "Sita Ramam", "Major",
        "Karthikeya 2", "Virupaksha", "Mangalavaaram", "Hi Nanna",
        "Guntur Kaaram", "Eagle", "Hanu-Man", "Ooru Peru Bhairavakona",
        "Kalki 2898 AD", "Devara Part 1", "Salaar Part 1", "Animal",
        "Game Changer", "Pushpa 2", "RRR", "Baahubali",
        "Baahubali 2", "Sye", "Magadheera", "Eega", "Jersey",
        "Arjun Reddy", "Geetha Govindam", "Ala Vaikunthapurramuloo",
        "Kshanam", "Evade Subramanyam", "Pelli Choopulu", "Ee Nagaraniki Emaindi",
        "Agent Sai Srinivasa Athreya", "Mathu Vadalara", "Jathi Ratnalu",
        "Palasa 1978", "Care of Kancharapalem", "C/o Kancharapalem"
      ],
      hard: [
        "Mangalavaaram", "Virupaksha", "Karthikeya 2", "Hanu-Man",
        "Ooru Peru Bhairavakona", "Sita Ramam", "Major", "Hi Nanna",
        "Guntur Kaaram", "Eagle", "Game Changer", "Pushpa 2",
        "Devara Part 1", "Salaar Part 1", "Kalki 2898 AD", "Animal",
        "Vakeel Saab", "Acharya", "Waltair Veerayya", "Veera Simha Reddy",
        "Bheemla Nayak", "Sarkaru Vaari Paata", "RRR", "Baahubali",
        "Baahubali 2", "Sye", "Magadheera", "Eega", "Jersey",
        "Arjun Reddy", "Geetha Govindam", "Ala Vaikunthapurramuloo",
        "Kshanam", "Evade Subramanyam", "Pelli Choopulu",
        "Ee Nagaraniki Emaindi", "Agent Sai Srinivasa Athreya",
        "Mathu Vadalara", "Jathi Ratnalu", "Palasa 1978",
        "Care of Kancharapalem"
      ],
      expert: [
        "C/o Kancharapalem", "Palasa 1978", "Mathu Vadalara",
        "Agent Sai Srinivasa Athreya", "Jathi Ratnalu", "Ee Nagaraniki Emaindi",
        "Pelli Choopulu", "Evade Subramanyam", "Kshanam", "Jersey",
        "Arjun Reddy", "Geetha Govindam", "Ala Vaikunthapurramuloo",
        "Sye", "Magadheera", "Eega", "1 Nenokkadine", "Chatrapathi",
        "Vikramarkudu", "Aravinda Sametha", "Rangasthalam",
        "Pushpa: The Rise", "Pushpa 2", "RRR", "Baahubali",
        "Baahubali 2", "Kalki 2898 AD", "Devara Part 1", "Salaar Part 1",
        "Animal", "Game Changer", "Guntur Kaaram", "Eagle",
        "Hi Nanna", "Sita Ramam", "Major", "Karthikeya 2",
        "Virupaksha", "Mangalavaaram", "Hanu-Man", "Ooru Peru Bhairavakona"
      ],
    },
  },

  /* ================= NEW: HOLLYWOOD MOVIES ================= */
  hollywood: {
    id: 'hollywood', name: 'Hollywood Movies', icon: '🎞️', tagline: 'Hollywood Blockbusters',
    hint: 'A popular Hollywood movie, character or actor',
    tiers: {
      easy: [
        "Titanic", "Avatar", "Avengers: Endgame", "Avengers: Infinity War",
        "The Avengers", "Iron Man", "Spider-Man", "Batman", "Superman",
        "Joker", "The Dark Knight", "Inception", "Interstellar",
        "The Matrix", "Jurassic Park", "Star Wars", "Harry Potter",
        "Lord of the Rings", "Fast & Furious", "Mission: Impossible",
        "Pirates of the Caribbean", "Transformers", "Terminator",
        "Rocky", "The Godfather", "Forrest Gump", "Gladiator",
        "The Lion King", "Frozen", "Toy Story", "Finding Nemo"
      ],
      medium: [
        "Avengers: Age of Ultron", "Spider-Man: No Way Home",
        "Spider-Man: Homecoming", "Spider-Man: Far From Home",
        "The Amazing Spider-Man", "Doctor Strange", "Thor: Ragnarok",
        "Black Panther", "Captain America: Civil War", "Captain Marvel",
        "Guardians of the Galaxy", "Ant-Man", "Deadpool", "Wolverine",
        "X-Men", "Logan", "The Batman", "Batman Begins", "The Dark Knight Rises",
        "Man of Steel", "Wonder Woman", "Aquaman", "The Flash",
        "Dune", "Dune: Part Two", "Oppenheimer", "Barbie",
        "The Wolf of Wall Street", "Shutter Island", "Django Unchained",
        "Pulp Fiction", "Fight Club", "The Shawshank Redemption",
        "The Green Mile", "The Prestige", "Memento", "Tenet",
        "John Wick", "Mad Max: Fury Road", "The Revenant",
        "Top Gun: Maverick", "Mission: Impossible – Fallout",
        "The Notebook", "La La Land", "The Greatest Showman"
      ],
      hard: [
        "The Dark Knight", "Inception", "Interstellar", "Tenet",
        "Memento", "The Prestige", "Dunkirk", "Oppenheimer",
        "The Matrix", "The Matrix Reloaded", "The Matrix Revolutions",
        "Gladiator", "The Gladiator II", "Saving Private Ryan",
        "Schindler's List", "The Pianist", "The Revenant",
        "Once Upon a Time in Hollywood", "Inglourious Basterds",
        "Django Unchained", "The Hateful Eight", "Kill Bill",
        "Pulp Fiction", "Reservoir Dogs", "Fight Club",
        "The Shawshank Redemption", "Forrest Gump", "The Godfather",
        "The Godfather Part II", "Goodfellas", "Casino", "Scarface",
        "The Departed", "The Wolf of Wall Street", "Shutter Island",
        "Catch Me If You Can", "The Terminal", "The Truman Show",
        "The Green Mile", "The Curious Case of Benjamin Button",
        "The Social Network", "The Imitation Game", "The Theory of Everything",
        "Bohemian Rhapsody", "Rocketman", "Whiplash", "La La Land",
        "The Greatest Showman", "A Star Is Born", "The Notebook"
      ],
      expert: [
        "Memento", "Tenet", "Dunkirk", "The Prestige",
        "The Matrix Reloaded", "The Matrix Revolutions",
        "The Godfather Part II", "Goodfellas", "Casino", "Scarface",
        "The Departed", "The Irishman", "The Aviator", "The Revenant",
        "Once Upon a Time in Hollywood", "Inglourious Basterds",
        "The Hateful Eight", "Kill Bill", "Reservoir Dogs",
        "The Truman Show", "The Curious Case of Benjamin Button",
        "The Social Network", "The Imitation Game",
        "The Theory of Everything", "Bohemian Rhapsody", "Rocketman",
        "Whiplash", "A Star Is Born", "The Notebook",
        "The Shawshank Redemption", "The Green Mile", "Forrest Gump",
        "Saving Private Ryan", "Schindler's List", "The Pianist",
        "Gladiator II", "Dune: Part Two", "Oppenheimer", "Barbie",
        "Top Gun: Maverick", "Mad Max: Fury Road", "John Wick",
        "Mission: Impossible – Fallout", "Deadpool & Wolverine",
        "Spider-Man: Across the Spider-Verse"
      ],
    },
  },
};

/* GAME MODES */
export const GAME_MODES = [
  { id: 'classic', name: 'Classic', icon: '🕵️', desc: 'One imposter hides among the crew.', imposters: 1, categories: 'pick' },
  { id: 'double', name: 'Double Imposter', icon: '👥', desc: 'Two imposters are hiding. Trust less.', imposters: 2, categories: 'pick' },
  { id: 'triple', name: 'Triple Imposter', icon: '🔥', desc: 'Three imposters! Needs at least 7 players.', imposters: 3, categories: 'pick' },
  { id: 'random', name: 'Random Category', icon: '🎲', desc: 'The arena rolls a random category every game.', categories: 'random' },
  { id: 'naruto', name: 'Naruto Only', icon: '🍥', desc: 'Only ninjas from the Naruto universe.', categories: 'fixed', fixed: 'naruto' },
  { id: 'cricket', name: 'Cricket Only', icon: '🏏', desc: 'Only cricket legends from around the world.', categories: 'fixed', fixed: 'cricket' },
  { id: 'tollywood', name: 'Tollywood Only', icon: '🎬', desc: 'Only stars and directors of Telugu cinema.', categories: 'fixed', fixed: 'tollywood' },
  { id: 'bollywood', name: 'Bollywood Only', icon: '🎥', desc: 'Only stars and directors of Hindi cinema.', categories: 'fixed', fixed: 'bollywood' },
  { id: 'panindia', name: 'Pan India Movies', icon: '🎬', desc: 'Only pan-Indian films, actors and directors.', categories: 'fixed', fixed: 'panindia' },
  { id: 'tfi', name: 'TFI Movies', icon: '🌟', desc: 'Only Telugu Film Industry films and stars.', categories: 'fixed', fixed: 'tfi' },
  { id: 'hollywood', name: 'Hollywood Movies', icon: '🎞️', desc: 'Only popular Hollywood films and stars.', categories: 'fixed', fixed: 'hollywood' },
  { id: 'custom', name: 'Custom Words', icon: '✍️', desc: 'Use your own list (up to 100 words).', categories: 'fixed', fixed: 'custom', custom: true },
  { id: 'expert', name: 'Expert Mode', icon: '🧠', desc: 'Obscure names, look-alike pairs, zero imposter hints.', difficulty: 'expert', hints: false, categories: 'pick' },
  { id: 'reverse', name: 'Reverse Imposter', icon: '🔄', desc: 'Only the insider knows the secret. Crew only know the category!', reverse: true, categories: 'pick' },
];

/* SIMPLE DATABASE FOR ONLINE MODE */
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
  },
  bollywood: {
    easy: ["Shah Rukh Khan","Salman Khan","Aamir Khan","Amitabh Bachchan","Akshay Kumar","Ajay Devgn","Hrithik Roshan","Ranbir Kapoor","Deepika Padukone","Alia Bhatt","Priyanka Chopra","Katrina Kaif"],
    medium: ["Ranveer Singh","Shahid Kapoor","Varun Dhawan","Saif Ali Khan","Abhishek Bachchan","John Abraham","Kartik Aaryan","Ayushmann Khurrana","Rajkummar Rao","Vicky Kaushal","Kareena Kapoor","Anushka Sharma"],
    hard: ["Nawazuddin Siddiqui","Pankaj Tripathi","Manoj Bajpayee","Irrfan Khan","Kay Kay Menon","Vidya Balan","Kangana Ranaut","Taapsee Pannu","Bhumi Pednekar","Radhika Apte","Sobhita Dhulipala","Vijay Varma"],
    expert: ["Pratik Gandhi","Abhishek Banerjee","Jaideep Ahlawat","Adarsh Gourav","Sanya Malhotra","Fatima Sana Shaikh","Ishaan Khatter","Rohit Saraf","Angad Bedi","Amit Sadh","Mukesh Tiwari","Ashutosh Rana"]
  },
  panindia: {
    easy: ["Baahubali","RRR","KGF","Kantara","Pushpa","Salaar","Pathaan","Jawan","Animal","Devara","Kalki 2898 AD","Vikram"],
    medium: ["Ponniyin Selvan","Leo","Jailer","Vettaiyan","Kanguva","Amaran","Rocketry","Soorarai Pottru","Asuran","Karnan","Maharaja","Manjummel Boys"],
    hard: ["Vikrant Rona","Ugramm","Salaar Part 1","Bramayugam","2018","Nayattu","Minnal Murali","Malayankunju","Vada Chennai","Jai Bhim","Pariyerum Perumal","Karthi"],
    expert: ["Kaithi","Thug Life","Vikram 2","Malaikottai Vaaliban","Barroz","Marco","Ayyappanum Koshiyum","Vikram Vedha","Ponniyin Selvan 2","Indian 2","Coolie","Amaran"]
  },
  tfi: {
    easy: ["RRR","Baahubali","Baahubali 2","Pushpa","Pushpa 2","Kalki 2898 AD","Salaar Part 1","Devara Part 1","Animal","Arjun Reddy","Geetha Govindam","Ala Vaikunthapurramuloo"],
    medium: ["Jersey","Kshanam","Eega","Magadheera","Sye","1 Nenokkadine","Chatrapathi","Vikramarkudu","Aravinda Sametha","Rangasthalam","Pushpa: The Rise","Vakeel Saab"],
    hard: ["Acharya","Waltair Veerayya","Veera Simha Reddy","Bheemla Nayak","Sarkaru Vaari Paata","Sita Ramam","Major","Karthikeya 2","Virupaksha","Mangalavaaram","Hi Nanna","Hanu-Man"],
    expert: ["Ooru Peru Bhairavakona","Eagle","Guntur Kaaram","Game Changer","Pelli Choopulu","Evade Subramanyam","Mathu Vadalara","Jathi Ratnalu","Palasa 1978","Care of Kancharapalem","Agent Sai Srinivasa Athreya","Ee Nagaraniki Emaindi"]
  },
  hollywood: {
    easy: ["Titanic","Avatar","Avengers: Endgame","Avengers: Infinity War","The Avengers","Iron Man","Spider-Man","Batman","Superman","Joker","The Dark Knight","Inception"],
    medium: ["Interstellar","The Matrix","Jurassic Park","Star Wars","Harry Potter","Lord of the Rings","Fast & Furious","Mission: Impossible","Pirates of the Caribbean","Transformers","Terminator","The Godfather"],
    hard: ["Forrest Gump","Gladiator","The Lion King","Frozen","Toy Story","Finding Nemo","Dune","Oppenheimer","Barbie","The Wolf of Wall Street","Shutter Island","Django Unchained"],
    expert: ["Pulp Fiction","Fight Club","The Shawshank Redemption","The Green Mile","The Prestige","Memento","Tenet","John Wick","Mad Max: Fury Road","Top Gun: Maverick","La La Land","The Greatest Showman"]
  }
};
