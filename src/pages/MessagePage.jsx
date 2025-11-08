import React, { useState, useEffect } from 'react';
import ChatBox from '../components/ChatBox';
import { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { useSearchParams } from 'react-router-dom';
import { messagesAPI } from '../services/api';
import api from '../services/api';

function MessagePage() {
  const [searchParams] = useSearchParams();
  const [recentChats, setRecentChats] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState(null);
  const { user } = useContext(AppContext);

  // Get user ID from URL parameters
  const urlUserId = searchParams.get('user');

  useEffect(() => {
    fetchRecentChats();
    // Poll for new chats every minute
    const interval = setInterval(fetchRecentChats, 60000);
    return () => clearInterval(interval);
  }, []);

  // Handle URL user parameter
  useEffect(() => {
    if (urlUserId) {
      setSelectedUser(parseInt(urlUserId));
      fetchUserInfo(parseInt(urlUserId));
    }
  }, [urlUserId]);

  const fetchUserInfo = async (userId) => {
    try {
      const resp = await api.get(`/auth/user/${userId}`);
      const data = resp.data;
      setUserInfo(data);
        // Add to recent chats if not already there
        setRecentChats(prev => {
          if (!prev.some(chat => chat.user_id === userId)) {
            return [...prev, {
              user_id: userId,
              name: data.name || data.email,
              last_message: '',
              last_message_time: new Date().toISOString()
            }];
          }
          return prev;
        });
    } catch (error) {
      console.error('Error fetching user info:', error);
    }
  };

  const fetchRecentChats = async () => {
    try {
      const resp = await messagesAPI.getConversations();
      setRecentChats(resp.data || []);
    } catch (error) {
      console.error('Error fetching recent chats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Messages</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Recent Chats */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <h2 className="text-xl font-semibold mb-4">Recent Chats</h2>
            
            {loading ? (
              <div className="flex justify-center items-center h-48">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : recentChats.length === 0 ? (
              <div className="text-gray-500 text-center py-8">
                No recent conversations
              </div>
            ) : (
              <div className="space-y-2">
                {recentChats.map((chat) => (
                  <div
                    key={chat.user_id}
                    onClick={() => setSelectedUser(chat.user_id)}
                    className={`p-3 rounded-lg cursor-pointer transition ${
                      selectedUser === chat.user_id
                        ? 'bg-blue-50 border-blue-500'
                        : 'hover:bg-gray-50 border-transparent'
                    } border`}
                  >
                    <div className="font-medium">{chat.name}</div>
                    <div className="text-sm text-gray-500 truncate">
                      {chat.last_message}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {new Date(chat.last_message_time).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Chat */}
          <div className="md:col-span-2">
            {selectedUser ? (
              <ChatBox
                receiverId={selectedUser}
                className="h-[600px]"
              />
            ) : (
              <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
                Select a conversation to start chatting
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MessagePage;
// // src/pages/client/ClientMessagePage.jsx
// import React, { useEffect, useState } from "react";
// import socket from "../socket";

// function ClientMessagePage() {
//   const [message, setMessage] = useState("");
//   const [receiverId, setReceiverId] = useState("");
//   const [messages, setMessages] = useState([]);

//   const storedUser = JSON.parse(localStorage.getItem("user"));

//   useEffect(() => {
//     if (storedUser) {
//       socket.emit("join", { room: `user_${storedUser.id}` });
//       console.log(`✅ Client joined room user_${storedUser.id}`);
//     }

//     socket.on("receive_message", (data) => {
//       setMessages((prev) => [...prev, data]);
//     });

//     return () => socket.off("receive_message");
//   }, []);

//   const sendMessage = () => {
//     if (!receiverId || !message.trim()) return alert("Enter receiver ID!");

//     const data = {
//       sender_id: storedUser.id,
//       receiver_id: receiverId,
//       content: message,
//       room: `user_${receiverId}`,
//     };

//     socket.emit("send_message", data);
//     setMessages((prev) => [...prev, data]);
//     setMessage("");
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 flex flex-col items-center py-10 px-6">
//       <div className="w-full max-w-2xl bg-white rounded-lg shadow-lg p-6">
//         <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
//           💬 Client Chat
//         </h2>

//         <div className="flex gap-2 mb-4">
//           <input
//             type="text"
//             placeholder="Receiver ID"
//             value={receiverId}
//             onChange={(e) => setReceiverId(e.target.value)}
//             className="border border-gray-300 p-2 rounded w-1/4 text-gray-800"
//           />
//           <input
//             type="text"
//             placeholder="Type a message..."
//             value={message}
//             onChange={(e) => setMessage(e.target.value)}
//             className="border border-gray-300 p-2 rounded flex-1 text-gray-800"
//           />
//           <button
//             onClick={sendMessage}
//             className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
//           >
//             Send
//           </button>
//         </div>

//         <div className="border border-gray-200 rounded-lg p-4 h-80 overflow-y-auto bg-gray-50">
//           {messages.length === 0 ? (
//             <p className="text-center text-gray-500">No messages yet.</p>
//           ) : (
//             messages.map((msg, i) => (
//               <div
//                 key={i}
//                 className={`mb-3 flex ${
//                   msg.sender_id === storedUser?.id
//                     ? "justify-end"
//                     : "justify-start"
//                 }`}
//               >
//                 <div
//                   className={`px-3 py-2 rounded-lg text-sm max-w-xs ${
//                     msg.sender_id === storedUser?.id
//                       ? "bg-blue-500 text-white"
//                       : "bg-gray-200 text-gray-900"
//                   }`}
//                 >
//                   {msg.content}
//                 </div>
//               </div>
//             ))
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ClientMessagePage;
