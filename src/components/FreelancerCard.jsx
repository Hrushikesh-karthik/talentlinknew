import React from 'react';
import { FaEnvelope } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

function FreelancerCard({ freelancer }) {
  const navigate = useNavigate();

  const handleMessage = () => {
    navigate(`/messages?user=${freelancer.id}`);
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 flex flex-col justify-between">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">{freelancer.name || freelancer.email}</h3>
        <p className="text-sm text-gray-500">{freelancer.email}</p>
        <p className="text-xs text-gray-400 mt-2">Member since: {new Date(freelancer.created_at).toLocaleDateString()}</p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={handleMessage}
          className="flex items-center gap-2 bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition"
        >
          <FaEnvelope />
          <span>Message</span>
        </button>
      </div>
    </div>
  );
}

export default FreelancerCard;
