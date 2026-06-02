import {
  BadgeCheck,
  BedDouble,
  Bike,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  FileText,
  Headphones,
  Laptop,
  Megaphone,
  MessageSquareText,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';

export const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: Sparkles },
  { href: '/marketplace', label: 'Marketplace', icon: ShoppingBag },
  { href: '/notes', label: 'Notes', icon: FileText },
  { href: '/lost-found', label: 'Lost & Found', icon: Search },
  { href: '/events', label: 'Events', icon: CalendarDays },
  { href: '/internships', label: 'Internships', icon: BriefcaseBusiness },
  { href: '/complaints', label: 'Complaints', icon: ClipboardList },
  { href: '/chat', label: 'Chat', icon: MessageSquareText },
  { href: '/admin', label: 'Admin', icon: ShieldCheck },
];

export const landingStats = [
  { value: '18K+', label: 'campus members' },
  { value: '7.4K', label: 'verified trades' },
  { value: '42K', label: 'notes downloaded' },
  { value: '96%', label: 'complaint closure' },
];

export const modules = [
  { icon: ShoppingBag, title: 'Verified marketplace', body: 'Books, electronics, cycles, furniture, hostel essentials, seller profiles, wishlists, filters, and paginated discovery.' },
  { icon: FileText, title: 'Notes intelligence', body: 'Upload notes, search by subject, filter by semester, track downloads, and save the best resources.' },
  { icon: Search, title: 'Lost & found desk', body: 'Report missing or found items, attach images, contact owners, and resolve cases without messy group chats.' },
  { icon: CalendarDays, title: 'Events operating system', body: 'College events, club sessions, workshops, competitions, attendees, capacity, and organizer profiles.' },
  { icon: BriefcaseBusiness, title: 'Internship corner', body: 'Share internships, placement leads, stipends, deadlines, locations, and application links.' },
  { icon: MessageSquareText, title: 'Real-time campus chat', body: 'One-to-one messaging, online presence, message notifications, typing states, and read receipts.' },
  { icon: ClipboardList, title: 'Hostel complaints', body: 'Raise complaints, track status, upload evidence, and let admins resolve issues from a dedicated panel.' },
  { icon: ShieldCheck, title: 'Admin governance', body: 'Manage users, moderate spam, approve content, review analytics, and handle complaint resolution.' },
];

export const categoryTiles = [
  { label: 'Books', count: '1,240', icon: BookOpen, color: 'bg-sky-500' },
  { label: 'Electronics', count: '830', icon: Laptop, color: 'bg-violet-500' },
  { label: 'Cycles', count: '356', icon: Bike, color: 'bg-emerald-500' },
  { label: 'Hostel', count: '972', icon: BedDouble, color: 'bg-amber-500' },
];

export const dashboardStats = [
  { label: 'Total listings', value: '28', delta: '+14%', icon: ShoppingBag },
  { label: 'Notes uploaded', value: '64', delta: '+8%', icon: FileText },
  { label: 'Events joined', value: '11', delta: '+3', icon: CalendarDays },
  { label: 'Saved posts', value: '47', delta: '+21%', icon: BadgeCheck },
  { label: 'Complaints raised', value: '5', delta: '2 open', icon: ClipboardList },
];

export const activityData = [
  { month: 'Jan', listings: 8, notes: 14 },
  { month: 'Feb', listings: 13, notes: 18 },
  { month: 'Mar', listings: 10, notes: 22 },
  { month: 'Apr', listings: 18, notes: 28 },
  { month: 'May', listings: 24, notes: 35 },
  { month: 'Jun', listings: 28, notes: 41 },
];

export const categoryData = [
  { name: 'Books', value: 38 },
  { name: 'Electronics', value: 24 },
  { name: 'Hostel', value: 18 },
  { name: 'Cycles', value: 12 },
  { name: 'Furniture', value: 8 },
];

export const products = [
  { title: 'MacBook Air M1', price: '₹46,000', category: 'Electronics', condition: 'Like new', seller: 'Ananya Rao', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80', saves: 42 },
  { title: 'Calculus + Linear Algebra Set', price: '₹1,450', category: 'Books', condition: 'Good', seller: 'Dev Mehta', image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80', saves: 18 },
  { title: 'Firefox Hybrid Cycle', price: '₹7,800', category: 'Cycles', condition: 'Good', seller: 'Kabir Singh', image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80', saves: 31 },
  { title: 'Minimal Study Table', price: '₹2,100', category: 'Furniture', condition: 'Fair', seller: 'Nisha Menon', image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=80', saves: 9 },
  { title: 'Sony Noise Cancelling Headphones', price: '₹5,400', category: 'Electronics', condition: 'Like new', seller: 'Rohan Das', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', saves: 27 },
  { title: 'Hostel Bedding Kit', price: '₹950', category: 'Hostel items', condition: 'New', seller: 'Meera Iyer', image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80', saves: 16 },
];

export const notes = [
  { title: 'Data Structures complete unit notes', subject: 'Computer Science', semester: 'Sem 3', downloads: 1240, author: 'Aarav' },
  { title: 'Organic Chemistry mechanisms', subject: 'Chemistry', semester: 'Sem 2', downloads: 884, author: 'Diya' },
  { title: 'Microeconomics graph pack', subject: 'Economics', semester: 'Sem 1', downloads: 642, author: 'Ishaan' },
  { title: 'Thermodynamics formula sheet', subject: 'Mechanical', semester: 'Sem 4', downloads: 531, author: 'Tara' },
];

export const events = [
  { title: 'AI product sprint', type: 'Workshop', date: 'Jun 12', seats: '84/120', icon: Wrench },
  { title: 'Inter-college design jam', type: 'Competition', date: 'Jun 18', seats: '42/60', icon: Sparkles },
  { title: 'Founders club mixer', type: 'Club', date: 'Jun 21', seats: '160/200', icon: Users },
];

export const internships = [
  { role: 'Product Design Intern', company: 'Figma Labs', stipend: '₹35k/mo', location: 'Remote', deadline: 'Jun 20' },
  { role: 'Backend Engineering Intern', company: 'Razorpay', stipend: '₹55k/mo', location: 'Bengaluru', deadline: 'Jun 26' },
  { role: 'Growth Analyst Intern', company: 'Airbnb Campus', stipend: '₹30k/mo', location: 'Hybrid', deadline: 'Jul 02' },
];

export const complaints = [
  { title: 'Wi-Fi outage in Block C', status: 'In progress', category: 'WIFI', age: '2h ago' },
  { title: 'Water leakage near room 214', status: 'Pending', category: 'WATER', age: '5h ago' },
  { title: 'Mess cleanliness request', status: 'Resolved', category: 'FOOD', age: '1d ago' },
];

export const conversations = [
  { name: 'Ananya Rao', preview: 'I can meet near library at 6.', time: '2m', online: true },
  { name: 'Dev Mehta', preview: 'Shared the PDF and invoice.', time: '19m', online: true },
  { name: 'Hostel Admin', preview: 'Your complaint is being reviewed.', time: '1h', online: false },
];

export const adminMetrics = [
  { label: 'Users', value: '18,420', icon: Users },
  { label: 'Revenue protected', value: '₹8.7L', icon: CircleDollarSign },
  { label: 'Spam removed', value: '312', icon: Megaphone },
  { label: 'Avg response', value: '18m', icon: Headphones },
];
