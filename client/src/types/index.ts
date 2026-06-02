export interface User {
  id: string;
  email: string;
  name: string;
  role: 'STUDENT' | 'ADMIN';
  avatar?: string;
  bio?: string;
  phone?: string;
  college?: string;
  department?: string;
  year?: number;
  isVerified: boolean;
  isOnline?: boolean;
  lastSeen?: string;
  createdAt: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  condition: ProductCondition;
  images: string[];
  location?: string;
  isActive: boolean;
  isSold: boolean;
  views: number;
  sellerId: string;
  seller: Pick<User, 'id' | 'name' | 'avatar' | 'college'>;
  _count?: { wishlists: number };
  createdAt: string;
  updatedAt: string;
}

export type ProductCategory = 'BOOKS' | 'ELECTRONICS' | 'HOSTEL_ITEMS' | 'CYCLES' | 'FURNITURE' | 'OTHER';
export type ProductCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'POOR';

export interface Note {
  id: string;
  title: string;
  description?: string;
  subject: string;
  semester?: number;
  fileUrl: string;
  fileName: string;
  fileSize?: number;
  downloads: number;
  uploaderId: string;
  uploader: Pick<User, 'id' | 'name' | 'avatar'>;
  createdAt: string;
}

export interface LostFoundItem {
  id: string;
  title: string;
  description: string;
  type: 'LOST' | 'FOUND';
  status: 'OPEN' | 'RESOLVED';
  images: string[];
  location?: string;
  date?: string;
  contactInfo?: string;
  userId: string;
  user: Pick<User, 'id' | 'name' | 'avatar'>;
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  endDate?: string;
  location: string;
  category: EventCategory;
  image?: string;
  maxAttendees?: number;
  isActive: boolean;
  organizerId: string;
  organizer: Pick<User, 'id' | 'name' | 'avatar'>;
  _count?: { attendees: number };
  attendees?: Array<{ user: Pick<User, 'id' | 'name' | 'avatar'> }>;
  createdAt: string;
}

export type EventCategory = 'COLLEGE' | 'CLUB' | 'WORKSHOP' | 'COMPETITION' | 'OTHER';

export interface Internship {
  id: string;
  title: string;
  company: string;
  description: string;
  location?: string;
  type?: string;
  stipend?: string;
  duration?: string;
  applyLink: string;
  deadline?: string;
  isActive: boolean;
  postedById: string;
  postedBy: Pick<User, 'id' | 'name' | 'avatar'>;
  createdAt: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  images: string[];
  roomNumber?: string;
  hostelBlock?: string;
  adminResponse?: string;
  resolvedAt?: string;
  userId: string;
  user: Pick<User, 'id' | 'name' | 'avatar'>;
  createdAt: string;
}

export type ComplaintCategory = 'MAINTENANCE' | 'CLEANLINESS' | 'NOISE' | 'FOOD' | 'WIFI' | 'WATER' | 'ELECTRICITY' | 'OTHER';
export type ComplaintStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED';

export interface Message {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  conversationId: string;
  isRead: boolean;
  readAt?: string;
  sender: Pick<User, 'id' | 'name' | 'avatar'>;
  createdAt: string;
}

export interface Conversation {
  id: string;
  otherUser: Pick<User, 'id' | 'name' | 'avatar' | 'isOnline' | 'lastSeen'>;
  lastMessage: Message | null;
  lastMessageAt: string;
  unreadCount: number;
}

export interface DashboardStats {
  platformMetrics: {
    activeListings: number;
    notesAvailable: number;
    upcomingEvents: number;
    openInternships: number;
  };
  userMetrics: {
    yourListings: number;
    notesUploaded: number;
    eventsJoined: number;
    complaintsRaised: number;
  };
  recentProducts: Product[];
  recentNotes: Note[];
  categoryBreakdown: Array<{ category: string; count: number }>;
  monthlyActivity: Array<{ month: string; count: number }>;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}
