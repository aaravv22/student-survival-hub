import bcrypt from 'bcryptjs';
import { PrismaClient, Role } from '@prisma/client';

type SeedSummary = {
  users: number;
  products: number;
  notes: number;
  lostFoundItems: number;
  events: number;
  internships: number;
  complaints: number;
  conversations: number;
  messages: number;
};

const DEMO_DOMAIN = 'survivalhub.demo';
const DEMO_PASSWORD = 'Demo@1234';

const avatars = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1554151228-14d9def656e4?w=200&h=200&fit=crop',
];

const productImages = {
  books: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=900&h=700&fit=crop',
  electronics: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&h=700&fit=crop',
  cycles: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=900&h=700&fit=crop',
  hostel: 'https://images.unsplash.com/photo-1587135991058-8816b028691f?w=900&h=700&fit=crop',
  furniture: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=900&h=700&fit=crop',
};

const eventImages = [
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&h=700&fit=crop',
  'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1000&h=700&fit=crop',
  'https://images.unsplash.com/photo-1515169067865-5387ec356754?w=1000&h=700&fit=crop',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1000&h=700&fit=crop',
];

const day = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date;
};

const hourRange = (startOffset: number, hours: number) => ({
  date: day(startOffset),
  endDate: new Date(day(startOffset).getTime() + hours * 60 * 60 * 1000),
});

const pick = <T>(items: T[], index: number): T => items[index % items.length];

export const seedDemoData = async (prisma: PrismaClient): Promise<SeedSummary> => {
  await prisma.user.deleteMany({ where: { email: { endsWith: `@${DEMO_DOMAIN}` } } });

  const password = await bcrypt.hash(DEMO_PASSWORD, 12);
  const userInputs = [
    ['Aarav Menon', 'Computer Science', 3, 'aarav.menon'],
    ['Nisha Rao', 'Electronics', 2, 'nisha.rao'],
    ['Kabir Sharma', 'Mechanical', 4, 'kabir.sharma'],
    ['Meera Iyer', 'Design', 2, 'meera.iyer'],
    ['Rohan Kapoor', 'Information Technology', 3, 'rohan.kapoor'],
    ['Ananya Das', 'Data Science', 4, 'ananya.das'],
    ['Dev Patel', 'Computer Science', 1, 'dev.patel'],
    ['Sara Khan', 'Marketing', 3, 'sara.khan'],
    ['Ishaan Gupta', 'Civil Engineering', 2, 'ishaan.gupta'],
    ['Priya Nair', 'Biotechnology', 4, 'priya.nair'],
    ['Tanvi Joshi', 'Economics', 1, 'tanvi.joshi'],
    ['Vikram Sethi', 'Mathematics', 3, 'vikram.sethi'],
  ] as const;

  const users = await Promise.all(userInputs.map(([name, department, year, handle], index) =>
    prisma.user.create({
      data: {
        email: `${handle}@${DEMO_DOMAIN}`,
        name,
        password,
        avatar: pick(avatars, index),
        bio: `${department} student who uses Student Survival Hub for campus life, academics, and quick peer help.`,
        phone: `+91 98765 ${String(43000 + index).padStart(5, '0')}`,
        college: 'Northbridge Institute of Technology',
        department,
        year,
        role: Role.STUDENT,
        isVerified: true,
        isOnline: index % 3 === 0,
        lastSeen: day(-index),
        createdAt: day(-120 + index * 4),
      },
    })
  ));

  const admin = await prisma.user.create({
    data: {
      email: `warden.admin@${DEMO_DOMAIN}`,
      name: 'Hostel Admin',
      password,
      avatar: pick(avatars, 5),
      college: 'Northbridge Institute of Technology',
      department: 'Student Affairs',
      role: Role.ADMIN,
      isVerified: true,
    },
  });

  const products = [
    ['Operating System Concepts 10th Edition', 'Clean copy with highlighted scheduling and memory management chapters. Useful for OS midterms.', 850, 'BOOKS', 'GOOD', 'Library Steps', productImages.books],
    ['Engineering Mathematics Sem 3 Bundle', 'Kreyszig, class notes, solved university papers, and formula sheets in one set.', 650, 'BOOKS', 'GOOD', 'Block C Common Room', productImages.books],
    ['Data Structures Lab Manual', 'Spiral-bound lab manual with C++ implementations and viva questions.', 180, 'BOOKS', 'FAIR', 'CS Department Lobby', productImages.books],
    ['Quantitative Aptitude CAT Prep Set', 'Arun Sharma QA and LRDI books, barely used, no torn pages.', 720, 'BOOKS', 'LIKE_NEW', 'Cafeteria', productImages.books],
    ['Microprocessors and Interfacing Textbook', 'Includes handwritten 8086 notes and previous-year numerical solutions.', 420, 'BOOKS', 'GOOD', 'ECE Lab 2', productImages.books],
    ['Casio FX-991EX Scientific Calculator', 'Original calculator with cover, perfect for exams and lab work.', 900, 'ELECTRONICS', 'LIKE_NEW', 'Exam Cell', productImages.electronics],
    ['TP-Link Archer C6 Router', 'Dual-band router, helpful for hostel room Wi-Fi sharing. Adapter included.', 1350, 'ELECTRONICS', 'GOOD', 'Hostel A 2nd Floor', productImages.electronics],
    ['Logitech K380 Bluetooth Keyboard', 'Compact multi-device keyboard, works well with laptop and tablet.', 1400, 'ELECTRONICS', 'GOOD', 'Study Hall', productImages.electronics],
    ['Boat Rockerz Wireless Headphones', 'Comfortable for calls and lectures. Battery lasts around 8 hours.', 750, 'ELECTRONICS', 'FAIR', 'Music Club Room', productImages.electronics],
    ['Wacom One Small Drawing Tablet', 'Great for digital notes, design assignments, and online tutoring.', 2600, 'ELECTRONICS', 'LIKE_NEW', 'Design Studio', productImages.electronics],
    ['Hero Sprint City Cycle', 'Recently serviced, new brake pads, ideal for campus commute.', 4200, 'CYCLES', 'GOOD', 'Main Gate Cycle Stand', productImages.cycles],
    ['Btwin Riverside Hybrid Cycle', 'Lightweight frame, smooth gears, includes lock and rear light.', 7800, 'CYCLES', 'LIKE_NEW', 'Sports Complex', productImages.cycles],
    ['Atlas Gearless Cycle', 'Simple sturdy cycle, best for short trips between hostel and classes.', 2500, 'CYCLES', 'FAIR', 'Hostel D Parking', productImages.cycles],
    ['Montra Downtown Cycle', 'Medium frame with bottle holder and mudguards. No punctures.', 5900, 'CYCLES', 'GOOD', 'Mechanical Workshop Side', productImages.cycles],
    ['Firefox Bad Attitude MTB', 'Mountain bike with front suspension, suitable for campus roads.', 8200, 'CYCLES', 'GOOD', 'Basketball Court', productImages.cycles],
    ['Foldable Study Lamp', 'Three brightness modes, USB powered, useful for late-night study sessions.', 450, 'HOSTEL_ITEMS', 'GOOD', 'Hostel B 104', productImages.hostel],
    ['Single Bed Cotton Mattress', 'Six-inch mattress used for one semester with washable cover.', 2100, 'HOSTEL_ITEMS', 'GOOD', 'Hostel C 306', productImages.hostel],
    ['Electric Kettle 1.5L', 'Auto cut-off kettle, clean and working. Good for tea and noodles.', 600, 'HOSTEL_ITEMS', 'GOOD', 'Hostel A Pantry', productImages.hostel],
    ['Room Organizer Rack', 'Metal rack with four shelves for snacks, books, and toiletries.', 950, 'HOSTEL_ITEMS', 'FAIR', 'Hostel E Ground Floor', productImages.hostel],
    ['Mini Table Fan', 'Quiet table fan with adjustable tilt. Works well during power saver hours.', 700, 'HOSTEL_ITEMS', 'GOOD', 'Hostel B 212', productImages.hostel],
    ['Ergonomic Study Chair', 'Adjustable height chair with lumbar support. Minor scratches only.', 2200, 'FURNITURE', 'GOOD', 'Old Seminar Hall', productImages.furniture],
    ['Compact Folding Table', 'Portable table for laptop work, food, or balcony study sessions.', 850, 'FURNITURE', 'LIKE_NEW', 'Hostel C Reception', productImages.furniture],
    ['Wooden Bookshelf', 'Three-shelf unit, fits textbooks and files. Pickup required.', 1600, 'FURNITURE', 'FAIR', 'Block A Storage', productImages.furniture],
    ['Bean Bag With Refill', 'Blue bean bag, recently refilled, comfortable for common room seating.', 1100, 'FURNITURE', 'GOOD', 'Hostel D Lounge', productImages.furniture],
    ['Bedside Drawer Unit', 'Two drawers, sturdy, helpful for stationery and chargers.', 1250, 'FURNITURE', 'GOOD', 'Hostel E 118', productImages.furniture],
  ] as const;

  await prisma.product.createMany({
    data: products.map(([title, description, price, category, condition, location, image], index) => ({
      title,
      description,
      price,
      category,
      condition,
      location,
      images: [image],
      sellerId: pick(users, index).id,
      views: 12 + index * 7,
      createdAt: day(-30 + index),
    })),
  });

  const noteSubjects = ['OODP', 'DBMS', 'DAA', 'IoT', 'Operating Systems', 'Computer Networks'];
  const noteTitles = [
    'Unit 1 Quick Revision Notes', 'Previous Year Questions With Answers', 'Lab Viva Cheat Sheet', 'Midterm Formula Sheet',
    'Full Semester Handwritten Notes', 'Important Derivations', 'Assignment Solutions Set', 'Endsem Case Study Notes',
    'Topic-wise Mind Maps', 'Professor Lecture Summary',
  ];
  await prisma.note.createMany({
    data: Array.from({ length: 30 }, (_, index) => {
      const subject = pick(noteSubjects, index);
      return {
        title: `${subject} ${pick(noteTitles, index)}`,
        description: `Concise ${subject.toLowerCase()} material prepared from lectures, tutorials, and solved exam questions.`,
        subject,
        semester: (index % 8) + 1,
        fileUrl: `https://example.com/demo-notes/${subject.toLowerCase().replace(/\s+/g, '-')}-${index + 1}.pdf`,
        fileName: `${subject.replace(/\s+/g, '_')}_Demo_${index + 1}.pdf`,
        fileSize: 520000 + index * 41000,
        downloads: 8 + index * 3,
        uploaderId: pick(users, index + 2).id,
        createdAt: day(-45 + index),
      };
    }),
  });

  const seededProducts = await prisma.product.findMany({
    where: { seller: { email: { endsWith: `@${DEMO_DOMAIN}` } } },
    orderBy: { createdAt: 'asc' },
  });

  const seededNotes = await prisma.note.findMany({
    where: { uploader: { email: { endsWith: `@${DEMO_DOMAIN}` } } },
    orderBy: { createdAt: 'asc' },
  });

  const lostFound = [
    ['Lost iPhone 13 near basketball court', 'Blue iPhone 13 with a transparent case and metro card tucked inside.', 'LOST', 'OPEN', 'Basketball Court', -2, 'Call Aarav at +91 98765 43000'],
    ['Found student ID card: Mechatronics', 'ID card for a second-year student found after the robotics lab session.', 'FOUND', 'OPEN', 'Robotics Lab', -1, 'Collect from lab assistant desk'],
    ['Lost brown leather wallet', 'Contains college ID, library card, and a small photo. No cash reward needed, just ID cards.', 'LOST', 'OPEN', 'Cafeteria', -5, 'Message on hub chat'],
    ['Found white earbuds case', 'White earbuds case found below seat E12 after movie night.', 'FOUND', 'OPEN', 'Auditorium', -3, 'Contact cultural club desk'],
    ['Lost Casio calculator', 'FX-991EX calculator with name sticker on back, lost before signals exam.', 'LOST', 'RESOLVED', 'Exam Hall 3', -12, 'Returned through exam cell'],
    ['Found black Redmi phone', 'Phone was ringing near the library charging station, submitted to security.', 'FOUND', 'OPEN', 'Central Library', -4, 'Security desk has it'],
    ['Lost hostel access card', 'Red lanyard with Hostel B access card and room key.', 'LOST', 'OPEN', 'Main Gate', -6, 'Contact Hostel B reception'],
    ['Found wallet with bus pass', 'Small grey wallet with city bus pass and photocopy card.', 'FOUND', 'RESOLVED', 'Bus Stop', -15, 'Owner collected from reception'],
    ['Lost Samsung Galaxy Buds', 'Black case, left in seminar hall after placement talk.', 'LOST', 'OPEN', 'Seminar Hall 1', -7, 'Ping Sara on chat'],
    ['Found scientific calculator', 'Casio calculator found under desk after engineering maths tutorial.', 'FOUND', 'OPEN', 'Room 204', -2, 'Available with class representative'],
    ['Lost OnePlus phone charger', 'Black 65W adapter and red cable missing from study hall plug point.', 'LOST', 'OPEN', 'Study Hall', -1, 'Contact Dev'],
    ['Found institute ID card: Priya Nair', 'ID card found near biotech building stairs.', 'FOUND', 'RESOLVED', 'Biotech Block', -9, 'Handed to department office'],
    ['Lost black wallet near gym', 'Minimal wallet with Aadhaar photocopy and gym membership slip.', 'LOST', 'OPEN', 'Gym', -4, 'Call number on ID card'],
    ['Found AirPods Pro', 'Earbuds found in a labelled black pouch after hackathon cleanup.', 'FOUND', 'OPEN', 'Innovation Lab', -3, 'Describe engraving to claim'],
    ['Lost graphics calculator', 'TI calculator used for design math elective, has a green name label.', 'LOST', 'OPEN', 'Design Studio', -8, 'Message Meera'],
  ] as const;

  await prisma.lostFoundItem.createMany({
    data: lostFound.map(([title, description, type, status, location, dateOffset, contactInfo], index) => ({
      title,
      description,
      type,
      status,
      location,
      date: day(dateOffset),
      contactInfo,
      images: [],
      userId: pick(users, index + 4).id,
      createdAt: day(dateOffset),
    })),
  });

  const eventInputs = [
    ['React Native Workshop', 'Hands-on mobile app workshop covering navigation, API calls, and deployment basics.', 3, 5, 'Innovation Lab', 'WORKSHOP', 60],
    ['Campus Code Sprint', 'A 24-hour hackathon for solving student life problems with working prototypes.', 8, 24, 'Auditorium', 'COMPETITION', 120],
    ['Design Club Portfolio Review', 'Peer and alumni feedback session for UI, product, and communication design portfolios.', 5, 3, 'Design Studio', 'CLUB', 40],
    ['Data Science Case Challenge', 'Teams analyze cafeteria demand data and pitch operational recommendations.', 12, 4, 'Seminar Hall 2', 'COMPETITION', 80],
    ['Open Mic Cultural Evening', 'Music, poetry, stand-up, and jam sessions hosted by the cultural club.', 10, 4, 'Amphitheatre', 'CLUB', 200],
    ['Cybersecurity Capture The Flag', 'Beginner-friendly CTF with web, crypto, and forensics challenges.', 15, 6, 'CS Lab 4', 'COMPETITION', 70],
    ['Resume Clinic With Alumni', 'Small-group review for internship resumes and LinkedIn profiles.', 6, 2, 'Placement Cell', 'WORKSHOP', 45],
    ['Entrepreneurship Pitch Night', 'Student founders pitch campus startup ideas to mentors and angel network guests.', 18, 3, 'Incubation Centre', 'COLLEGE', 100],
    ['Robotics Line Follower Contest', 'Build and tune autonomous bots for the annual robotics club track.', 21, 5, 'Robotics Arena', 'COMPETITION', 90],
    ['Film Club Screening: Documentary Night', 'Screening followed by a discussion on storytelling and campus media.', 9, 3, 'Mini Auditorium', 'CLUB', 75],
    ['Python for Research Workshop', 'Practical notebooks for data cleaning, plotting, and reproducible reports.', 14, 4, 'Computer Centre', 'WORKSHOP', 65],
    ['Inter-Hostel Quiz League', 'General quiz with tech, sports, cinema, and campus trivia rounds.', 17, 3, 'Hostel Common Hall', 'COMPETITION', 160],
    ['Mental Wellness Circle', 'Counsellor-led peer discussion on exam stress, routines, and support systems.', 4, 2, 'Wellness Centre', 'COLLEGE', 35],
    ['Finance Club Mock Stock Market', 'Simulated market event with sector research and portfolio strategy rounds.', 23, 4, 'Seminar Hall 3', 'CLUB', 70],
    ['Git and GitHub Bootcamp', 'Version control basics, branching, pull requests, and project collaboration workflow.', 2, 3, 'CS Lab 2', 'WORKSHOP', 55],
  ] as const;

  const events = await Promise.all(eventInputs.map(([title, description, offset, hours, location, category, maxAttendees], index) => {
    const range = hourRange(offset, hours);
    return prisma.event.create({
      data: {
        title,
        description,
        ...range,
        location,
        category,
        image: pick(eventImages, index),
        maxAttendees,
        organizerId: index % 5 === 0 ? admin.id : pick(users, index + 1).id,
        createdAt: day(-20 + index),
      },
    });
  }));

  await prisma.eventAttendee.createMany({
    data: events.flatMap((event, eventIndex) =>
      users.slice(0, 5 + (eventIndex % 5)).map(user => ({ eventId: event.id, userId: user.id }))
    ),
    skipDuplicates: true,
  });

  const internships = [
    ['Frontend Engineering Intern', 'CodeCart', 'Build reusable React components, polish checkout flows, and write UI tests.', 'Bengaluru', 'hybrid', 'Rs 25,000/month', '3 months', 'software'],
    ['Backend API Intern', 'CampusPay', 'Work on Node.js services, PostgreSQL schemas, and payment reconciliation dashboards.', 'Remote', 'remote', 'Rs 22,000/month', '6 months', 'software'],
    ['Full Stack Intern', 'LearnLoop', 'Ship features across Next.js, Express, Prisma, and analytics dashboards.', 'Pune', 'onsite', 'Rs 30,000/month', '4 months', 'software'],
    ['Mobile App Intern', 'HealthNest', 'Improve Flutter screens, crash reporting, and onboarding flows.', 'Hyderabad', 'hybrid', 'Rs 20,000/month', '3 months', 'software'],
    ['QA Automation Intern', 'RailGrid', 'Create Playwright and API regression suites for logistics workflows.', 'Remote', 'remote', 'Rs 18,000/month', '5 months', 'software'],
    ['Data Science Intern', 'AgroSense', 'Model crop yield trends using weather, soil, and satellite datasets.', 'Remote', 'remote', 'Rs 24,000/month', '3 months', 'data science'],
    ['ML Research Intern', 'VisionWorks AI', 'Prototype computer vision models and prepare experiment reports.', 'Bengaluru', 'onsite', 'Rs 35,000/month', '6 months', 'data science'],
    ['Business Analytics Intern', 'FinSight', 'Build SQL dashboards and cohort analyses for lending products.', 'Mumbai', 'hybrid', 'Rs 28,000/month', '4 months', 'data science'],
    ['Data Engineering Intern', 'MetroMove', 'Create ETL jobs, clean event streams, and monitor data quality.', 'Chennai', 'onsite', 'Rs 26,000/month', '6 months', 'data science'],
    ['NLP Intern', 'LexiLabs', 'Evaluate text classifiers and build annotation guidelines for education content.', 'Remote', 'remote', 'Rs 23,000/month', '3 months', 'data science'],
    ['Growth Marketing Intern', 'SnackBox', 'Plan campus campaigns, analyze conversion funnels, and run creator outreach.', 'Delhi NCR', 'hybrid', 'Rs 18,000/month', '3 months', 'marketing'],
    ['Social Media Intern', 'FitBuddy', 'Create reels, schedule content, and report engagement experiments.', 'Remote', 'remote', 'Rs 12,000/month', '2 months', 'marketing'],
    ['Product Marketing Intern', 'EduSpark', 'Write launch notes, competitor briefs, and student ambassador playbooks.', 'Bengaluru', 'hybrid', 'Rs 20,000/month', '4 months', 'marketing'],
    ['Market Research Intern', 'GreenKart', 'Interview users, summarize insights, and map campus adoption opportunities.', 'Remote', 'remote', 'Rs 15,000/month', '3 months', 'marketing'],
    ['Brand Partnerships Intern', 'EventHive', 'Coordinate sponsor outreach and maintain partnership trackers.', 'Mumbai', 'onsite', 'Rs 17,000/month', '3 months', 'marketing'],
    ['UI Design Intern', 'PixelPilot', 'Design web flows, component variants, and clickable Figma prototypes.', 'Remote', 'remote', 'Rs 22,000/month', '3 months', 'design'],
    ['UX Research Intern', 'CareCircle', 'Run user interviews, synthesize findings, and maintain research repositories.', 'Pune', 'hybrid', 'Rs 21,000/month', '4 months', 'design'],
    ['Graphic Design Intern', 'LitFest India', 'Create event posters, social templates, and sponsor decks.', 'Delhi NCR', 'onsite', 'Rs 14,000/month', '2 months', 'design'],
    ['Product Design Intern', 'TaskMint', 'Improve dashboard information architecture and interaction patterns.', 'Bengaluru', 'hybrid', 'Rs 28,000/month', '6 months', 'design'],
    ['Motion Design Intern', 'FrameForge', 'Animate explainers, UI microinteractions, and short campaign videos.', 'Remote', 'remote', 'Rs 18,000/month', '3 months', 'design'],
  ] as const;

  await prisma.internship.createMany({
    data: internships.map(([title, company, description, location, type, stipend, duration, area], index) => ({
      title,
      company,
      description: `${description} Ideal for students interested in ${area}.`,
      location,
      type,
      stipend,
      duration,
      applyLink: `https://example.com/internships/${company.toLowerCase().replace(/\W+/g, '-')}`,
      deadline: day(10 + index * 2),
      postedById: index % 4 === 0 ? admin.id : pick(users, index + 3).id,
      createdAt: day(-18 + index),
    })),
  });

  const seededInternships = await prisma.internship.findMany({
    where: { postedBy: { email: { endsWith: `@${DEMO_DOMAIN}` } } },
    orderBy: { createdAt: 'asc' },
  });

  const complaints = [
    ['Ceiling fan making loud noise', 'Fan in room 214 vibrates heavily at night and makes sleep difficult.', 'MAINTENANCE', 'PENDING', '214', 'B', null],
    ['Washroom needs deep cleaning', 'Second-floor washroom has stained sinks and blocked drain near shower area.', 'CLEANLINESS', 'IN_PROGRESS', 'Second Floor', 'C', 'Cleaning staff assigned for evening inspection.'],
    ['Wi-Fi down after 10 PM', 'Router near rooms 301-308 loses connectivity every night during study hours.', 'WIFI', 'PENDING', '304', 'A', null],
    ['Mess dinner quality complaint', 'Rice was undercooked twice this week and dal had very little seasoning.', 'FOOD', 'IN_PROGRESS', null, 'Mess', 'Mess supervisor asked to submit corrective action.'],
    ['Water leakage near window', 'Rainwater enters from window frame and dampens books kept near study table.', 'WATER', 'RESOLVED', '118', 'D', 'Window sealant applied and wall patch scheduled.'],
    ['Tube light flickering', 'Study table tube light flickers continuously and causes eye strain.', 'ELECTRICITY', 'RESOLVED', '407', 'E', 'Tube light replaced by electrician.'],
    ['Late-night noise in corridor', 'Students are playing music in the corridor after midnight during exam week.', 'NOISE', 'PENDING', 'Third Floor', 'B', null],
    ['Broken cupboard latch', 'Cupboard latch is broken and cannot be locked while leaving room.', 'MAINTENANCE', 'IN_PROGRESS', '229', 'A', 'Carpenter visit planned tomorrow.'],
    ['Low water pressure', 'Bathroom taps have very low pressure during morning hours.', 'WATER', 'PENDING', 'Ground Floor', 'C', null],
    ['Power socket sparking', 'Socket near left bed sparked when charger was plugged in.', 'ELECTRICITY', 'RESOLVED', '312', 'D', 'Socket replaced and wiring checked.'],
    ['Common room dust issue', 'Common room sofa and tables have accumulated dust after renovation work.', 'CLEANLINESS', 'IN_PROGRESS', 'Common Room', 'E', 'Housekeeping team notified.'],
    ['Mess token scanner not working', 'Scanner rejects valid ID cards and creates long breakfast queues.', 'FOOD', 'PENDING', null, 'Mess', null],
    ['Study room AC not cooling', 'AC runs but room stays warm even after one hour.', 'MAINTENANCE', 'RESOLVED', 'Study Room', 'A', 'Filter cleaned and gas level checked.'],
    ['Hostel gate light broken', 'Light near side gate is not working, making the path unsafe at night.', 'ELECTRICITY', 'IN_PROGRESS', 'Side Gate', 'B', 'Replacement fixture requested from stores.'],
    ['Laundry area drain smell', 'Drain smell near laundry room gets strong in the evening.', 'CLEANLINESS', 'PENDING', 'Laundry Room', 'C', null],
  ] as const;

  await prisma.complaint.createMany({
    data: complaints.map(([title, description, category, status, roomNumber, hostelBlock, adminResponse], index) => ({
      title,
      description,
      category,
      status,
      roomNumber,
      hostelBlock,
      adminResponse,
      images: [],
      resolvedAt: status === 'RESOLVED' ? day(-2 - index) : null,
      userId: pick(users, index + 1).id,
      createdAt: day(-25 + index),
    })),
  });

  await prisma.wishlist.createMany({
    data: seededProducts.slice(0, 10).map((product, index) => ({
      userId: pick(users, index + 2).id,
      productId: product.id,
    })),
    skipDuplicates: true,
  });

  await prisma.savedPost.createMany({
    data: [
      ...seededProducts.slice(0, 4).map((product, index) => ({
        userId: pick(users, index + 5).id,
        postId: product.id,
        postType: 'product',
      })),
      ...seededNotes.slice(0, 3).map((note, index) => ({
        userId: pick(users, index + 1).id,
        postId: note.id,
        postType: 'note',
      })),
      ...events.slice(0, 2).map((event, index) => ({
        userId: pick(users, index + 7).id,
        postId: event.id,
        postType: 'event',
      })),
      ...seededInternships.slice(0, 2).map((internship, index) => ({
        userId: pick(users, index + 9).id,
        postId: internship.id,
        postType: 'internship',
      })),
    ],
    skipDuplicates: true,
  });

  const conversationInputs = [
    [0, 1, ['Hey, is your OS book still available?', 'Yes, I can bring it to the library steps after 5.', 'Perfect, I will take it. Can you keep the PYQ sheets too?']],
    [2, 5, ['Can you send the ML notes link?', 'Uploaded them on the notes page this morning.', 'Found it, thanks. The evaluation metrics section is helpful.']],
    [3, 7, ['Are you going for portfolio review?', 'Yes, I booked a slot at 4 PM.', 'Nice, I will bring my app redesign screens.']],
    [4, 6, ['Did someone claim the Redmi phone?', 'Not yet. Security still has it.', 'I will share the report in our class group.']],
    [8, 10, ['Can I borrow your calculator for tomorrow?', 'I need it in the morning but can give it after lunch.', 'That works for the economics quiz.']],
    [9, 11, ['Is the Python workshop beginner friendly?', 'Yes, they said notebooks will be provided.', 'Great, I just joined the event.']],
    [1, 6, ['Can you reserve the electric kettle for Hostel A pickup?', 'Yes, I can keep it aside till 7 PM.', 'Awesome, I will pay after dinner.']],
    [5, 8, ['Your DBMS unit notes are very clear.', 'Thanks, I will upload the transaction management sheet too.', 'Please do, that is the only part I still find confusing.']],
  ] as const;

  let messageCount = 0;
  await Promise.all(conversationInputs.map(async ([senderIndex, receiverIndex, messages], convIndex) => {
    const first = users[senderIndex];
    const second = users[receiverIndex];
    const conversation = await prisma.conversation.create({
      data: {
        participants: { create: [{ userId: first.id }, { userId: second.id }] },
      },
    });

    let lastMessage = '';
    let lastMessageAt = day(-6 + convIndex);
    for (const [messageIndex, content] of messages.entries()) {
      const fromFirst = messageIndex % 2 === 0;
      const createdAt = new Date(day(-6 + convIndex).getTime() + messageIndex * 35 * 60 * 1000);
      await prisma.message.create({
        data: {
          content,
          senderId: fromFirst ? first.id : second.id,
          receiverId: fromFirst ? second.id : first.id,
          conversationId: conversation.id,
          isRead: messageIndex < messages.length - 1,
          readAt: messageIndex < messages.length - 1 ? createdAt : null,
          createdAt,
        },
      });
      lastMessage = content;
      lastMessageAt = createdAt;
      messageCount += 1;
    }

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessage, lastMessageAt },
    });
  }));

  const [userCount, productCount, noteCount, lostFoundCount, eventCount, internshipCount, complaintCount, conversationCount] = await Promise.all([
    prisma.user.count({ where: { email: { endsWith: `@${DEMO_DOMAIN}` } } }),
    prisma.product.count({ where: { seller: { email: { endsWith: `@${DEMO_DOMAIN}` } } } }),
    prisma.note.count({ where: { uploader: { email: { endsWith: `@${DEMO_DOMAIN}` } } } }),
    prisma.lostFoundItem.count({ where: { user: { email: { endsWith: `@${DEMO_DOMAIN}` } } } }),
    prisma.event.count({ where: { organizer: { email: { endsWith: `@${DEMO_DOMAIN}` } } } }),
    prisma.internship.count({ where: { postedBy: { email: { endsWith: `@${DEMO_DOMAIN}` } } } }),
    prisma.complaint.count({ where: { user: { email: { endsWith: `@${DEMO_DOMAIN}` } } } }),
    prisma.conversation.count({
      where: { participants: { some: { user: { email: { endsWith: `@${DEMO_DOMAIN}` } } } } },
    }),
  ]);

  return {
    users: userCount,
    products: productCount,
    notes: noteCount,
    lostFoundItems: lostFoundCount,
    events: eventCount,
    internships: internshipCount,
    complaints: complaintCount,
    conversations: conversationCount,
    messages: messageCount,
  };
};

export const demoCredentials = {
  password: DEMO_PASSWORD,
  studentEmail: `aarav.menon@${DEMO_DOMAIN}`,
  adminEmail: `warden.admin@${DEMO_DOMAIN}`,
};
