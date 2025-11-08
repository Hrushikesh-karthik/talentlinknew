import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaEnvelope, FaCheck, FaTimes, FaSpinner } from 'react-icons/fa';

function ProjectCard({ project, showProposals = false, onProposalAction, proposals }) {
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);

  const handleProposalAction = async (proposalId, action) => {
    setProcessing(true);
    try {
      await onProposalAction(proposalId, action);
    } finally {
      setProcessing(false);
    }
  };

  const handleMessage = (freelancerId) => {
    // Navigate to the messages page with the freelancer's ID
    navigate(`/messages?user=${freelancerId}`);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-semibold text-gray-800">{project.title}</h3>
        <span className="px-3 py-1 text-sm rounded-full bg-opacity-10 font-medium"
          style={{
            backgroundColor: project.status === 'open' ? '#E3FCF4' : project.status === 'in_progress' ? '#FFF4E5' : '#F8E8E8',
            color: project.status === 'open' ? '#14B8A6' : project.status === 'in_progress' ? '#F59E0B' : '#EF4444',
          }}
        >
          {project.status === 'open' ? 'Open' : project.status === 'in_progress' ? 'In Progress' : 'Completed'}
        </span>
      </div>

      <p className="text-gray-600 mb-4">{project.description}</p>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <span className="text-sm text-gray-500">Budget</span>
          <p className="font-semibold">${project.budget}</p>
        </div>
        <div>
          <span className="text-sm text-gray-500">Deadline</span>
          <p className="font-semibold">
            {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No deadline'}
          </p>
        </div>
      </div>

      {showProposals && proposals && proposals.length > 0 && (
        <div className="mt-6">
          <h4 className="text-lg font-semibold mb-3">Proposals</h4>
          <div className="space-y-4">
            {proposals.map((proposal) => (
              <div key={proposal.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{proposal.freelancer_name}</span>
                  <span className="text-blue-600 font-semibold">${proposal.bid_amount}</span>
                </div>
                <p className="text-gray-600 text-sm mb-3">{proposal.cover_letter}</p>
                <div className="flex justify-between items-center">
                  <div className="space-x-2">
                    {proposal.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleProposalAction(proposal.id, 'accept')}
                          disabled={processing}
                          className="bg-green-500 text-white px-3 py-1 rounded-md text-sm hover:bg-green-600 transition"
                        >
                          {processing ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                        </button>
                        <button
                          onClick={() => handleProposalAction(proposal.id, 'reject')}
                          disabled={processing}
                          className="bg-red-500 text-white px-3 py-1 rounded-md text-sm hover:bg-red-600 transition"
                        >
                          <FaTimes />
                        </button>
                      </>
                    )}
                  </div>
                  <button
                    onClick={() => handleMessage(proposal.freelancer_id)}
                    className="text-blue-500 hover:text-blue-600 transition"
                  >
                    <FaEnvelope className="text-xl" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectCard;
