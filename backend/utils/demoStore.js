// In-Memory Demo Data Store for resilient offline/development fallback
// Activated only when MongoDB is disconnected or in Demo Guest mode

const demoUsers = [
  {
    _id: '65c9155c4c8942d28d14828a',
    username: 'alex_linear',
    displayName: 'Alex Rivers',
    email: 'alex@chatsphere.io',
    avatar: { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
    bio: 'Staff Product Designer & ChatSphere Explorer',
    status: 'online',
    statusMessage: 'Designing the future of communication 🚀',
  },
  {
    _id: '65c9155c4c8942d28d14828b',
    username: 'sarah_connor',
    displayName: 'Sarah Connor',
    email: 'sarah@chatsphere.io',
    avatar: { url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80' },
    bio: 'Principal Infrastructure Engineer',
    status: 'online',
    statusMessage: 'Socket.IO latency benchmarks looking sub-20ms ⚡',
  },
  {
    _id: '65c9155c4c8942d28d14828c',
    username: 'marcus_brody',
    displayName: 'Marcus Brody',
    email: 'marcus@chatsphere.io',
    avatar: { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' },
    bio: 'Frontend Architect @ Linear/ChatSphere',
    status: 'away',
    statusMessage: 'Reviewing PR #42 🔍',
  },
];

let demoChats = [
  {
    _id: 'chat_group_design_system',
    name: 'design-system-core',
    isGroup: true,
    description: 'Design system primitives, tokens, and component guidelines',
    participants: demoUsers,
    admins: [demoUsers[0]._id],
    createdBy: demoUsers[0]._id,
    pinnedMessages: [],
    participantMeta: demoUsers.map((u) => ({ user: u._id, unreadCount: 0 })),
    updatedAt: new Date(Date.now() - 5 * 60 * 1000),
  },
  {
    _id: 'chat_dm_sarah',
    name: 'Sarah Connor',
    isGroup: false,
    participants: [demoUsers[0], demoUsers[1]],
    pinnedMessages: [],
    participantMeta: [
      { user: demoUsers[0]._id, unreadCount: 0 },
      { user: demoUsers[1]._id, unreadCount: 0 },
    ],
    updatedAt: new Date(Date.now() - 15 * 60 * 1000),
  },
];

let demoMessages = {
  chat_group_design_system: [
    {
      _id: 'msg_group_1',
      chat: 'chat_group_design_system',
      sender: demoUsers[1], // Sarah
      content: 'Welcome everyone! The new ChatSphere 3-column workspace is live. Notice how responsive the layout and Command Palette (⌘K) are.',
      type: 'text',
      attachments: [],
      reactions: [{ emoji: '🔥', user: demoUsers[0]._id }],
      readBy: [{ user: demoUsers[0]._id, readAt: new Date() }],
      deliveredTo: [demoUsers[0]._id],
      isPinned: true,
      createdAt: new Date(Date.now() - 25 * 60 * 1000),
    },
    {
      _id: 'msg_group_2',
      chat: 'chat_group_design_system',
      sender: demoUsers[2], // Marcus
      content: 'Obsidian dark palette (#0B0E14) looks incredible. Also love the hover toolbar with quick emoji reactions and quote replies!',
      type: 'text',
      attachments: [],
      reactions: [{ emoji: '❤️', user: demoUsers[0]._id }, { emoji: '👍', user: demoUsers[1]._id }],
      readBy: [{ user: demoUsers[0]._id, readAt: new Date() }],
      deliveredTo: [demoUsers[0]._id],
      createdAt: new Date(Date.now() - 10 * 60 * 1000),
    },
  ],
  chat_dm_sarah: [
    {
      _id: 'msg_dm_1',
      chat: 'chat_dm_sarah',
      sender: demoUsers[1], // Sarah
      content: 'Hey Alex! Did you verify the password strength bar and real-time field validation on the register form?',
      type: 'text',
      attachments: [],
      reactions: [{ emoji: '👍', user: demoUsers[0]._id }],
      readBy: [{ user: demoUsers[0]._id, readAt: new Date() }],
      deliveredTo: [demoUsers[0]._id],
      createdAt: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
      _id: 'msg_dm_2',
      chat: 'chat_dm_sarah',
      sender: demoUsers[0], // Alex (Current User)
      content: 'Yes! Tested end-to-end. Real-time feedback feels immediate and the demo guest button lets anyone test the app with one click.',
      type: 'text',
      attachments: [],
      reactions: [{ emoji: '🎉', user: demoUsers[1]._id }],
      readBy: [{ user: demoUsers[1]._id, readAt: new Date() }],
      deliveredTo: [demoUsers[1]._id],
      createdAt: new Date(Date.now() - 15 * 60 * 1000),
    },
  ],
};

// Update lastMessage references on initialization
demoChats[0].lastMessage = demoMessages.chat_group_design_system[1];
demoChats[1].lastMessage = demoMessages.chat_dm_sarah[1];

export const getDemoChats = (userId) => {
  return demoChats.map((c) => ({
    ...c,
    unreadCount: 0,
  }));
};

export const getDemoChatById = (chatId) => {
  return demoChats.find((c) => c._id === chatId) || null;
};

export const getDemoMessages = (chatId) => {
  return demoMessages[chatId] || [];
};

export const addDemoMessage = ({ chatId, sender, content, attachments = [], replyTo = null, type = 'text' }) => {
  const newMsg = {
    _id: `msg_demo_${Date.now()}`,
    chat: chatId,
    sender,
    content: content || '',
    type: attachments.length > 0 ? attachments[0].resourceType : type,
    attachments,
    reactions: [],
    readBy: [{ user: sender._id, readAt: new Date() }],
    deliveredTo: [],
    replyTo: replyTo ? (demoMessages[chatId]?.find((m) => m._id === replyTo) || null) : null,
    isEdited: false,
    isDeleted: false,
    isPinned: false,
    createdAt: new Date(),
  };

  if (!demoMessages[chatId]) demoMessages[chatId] = [];
  demoMessages[chatId].push(newMsg);

  // Update chat
  const chat = demoChats.find((c) => c._id === chatId);
  if (chat) {
    chat.lastMessage = newMsg;
    chat.updatedAt = new Date();
  }

  return newMsg;
};

export const searchDemoUsers = (q) => {
  if (!q) return demoUsers;
  const lower = q.toLowerCase();
  return demoUsers.filter(
    (u) => u.displayName.toLowerCase().includes(lower) || u.username.toLowerCase().includes(lower)
  );
};

export const accessOrCreateDemoChat = (targetUserId, currentUserId) => {
  const existing = demoChats.find((c) => !c.isGroup && c.participants.some((p) => p._id === targetUserId));
  if (existing) return existing;

  const targetUser = demoUsers.find((u) => u._id === targetUserId) || {
    _id: targetUserId,
    username: 'colleague',
    displayName: 'Colleague',
    avatar: { url: '' },
    status: 'online',
  };

  const newChat = {
    _id: `chat_dm_${Date.now()}`,
    name: targetUser.displayName,
    isGroup: false,
    participants: [demoUsers[0], targetUser],
    pinnedMessages: [],
    participantMeta: [
      { user: currentUserId, unreadCount: 0 },
      { user: targetUserId, unreadCount: 0 },
    ],
    updatedAt: new Date(),
  };

  demoChats.unshift(newChat);
  demoMessages[newChat._id] = [];
  return newChat;
};

export const createDemoGroupChat = ({ name, participantIds, description, currentUserId }) => {
  const members = participantIds.map((id) => demoUsers.find((u) => u._id === id) || { _id: id, displayName: 'Member', username: 'member' });
  members.unshift(demoUsers[0]);

  const newGroup = {
    _id: `chat_group_${Date.now()}`,
    name,
    isGroup: true,
    description: description || '',
    participants: members,
    admins: [currentUserId],
    createdBy: currentUserId,
    pinnedMessages: [],
    participantMeta: members.map((m) => ({ user: m._id, unreadCount: 0 })),
    updatedAt: new Date(),
  };

  demoChats.unshift(newGroup);
  demoMessages[newGroup._id] = [];
  return newGroup;
};
