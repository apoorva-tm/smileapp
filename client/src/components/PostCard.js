import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const PostCard = ({ post, onUpdate }) => {
  const { user } = useContext(AuthContext);
  const [isLiked, setIsLiked] = useState(
    post.likes?.some(like => {
      const likeId = typeof like === 'object' ? like._id : like;
      const userId = user?.id || user?._id;
      return likeId === userId || likeId?.toString() === userId?.toString();
    })
  );
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
  const [comments, setComments] = useState(post.comments || []);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const handleLike = async () => {
    try {
      const res = await api.put(`/posts/${post._id}/like`);
      setIsLiked(!isLiked);
      setLikesCount(res.data.likes.length);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const res = await api.post(`/posts/${post._id}/comment`, { text: commentText });
      setComments(res.data.comments);
      setCommentText('');
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const formatDate = (date) => {
    const now = new Date();
    const postDate = new Date(date);
    const diffInSeconds = Math.floor((now - postDate) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return postDate.toLocaleDateString();
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg mb-6">
      {/* Header */}
      <div className="flex items-center px-4 py-3 border-b">
        {post.user?.profilePicture ? (
          <img
            src={`http://localhost:5000${post.user.profilePicture}`}
            alt={post.user.username}
            className="h-10 w-10 rounded-full object-cover mr-3"
          />
        ) : (
          <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center mr-3">
            <span className="text-gray-600">
              {post.user?.username?.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        <Link to={`/profile/${post.user._id || post.user}`} className="font-semibold">
          {post.user?.username}
        </Link>
      </div>

      {/* Image */}
      <img
        src={`http://localhost:5000${post.image}`}
        alt="Post"
        className="w-full object-cover"
      />

      {/* Actions */}
      <div className="px-4 py-2">
        <div className="flex items-center space-x-4 mb-2">
          <button onClick={handleLike} className="focus:outline-none">
            <svg
              className={`w-6 h-6 ${isLiked ? 'text-red-500 fill-current' : 'text-gray-700'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>
          <button
            onClick={() => setShowComments(!showComments)}
            className="focus:outline-none"
          >
            <svg
              className="w-6 h-6 text-gray-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </button>
        </div>

        {/* Likes */}
        <div className="mb-1">
          <span className="font-semibold text-sm">{likesCount} likes</span>
        </div>

        {/* Caption */}
        {post.caption && (
          <div className="mb-2">
            <span className="font-semibold mr-2">{post.user?.username}</span>
            <span className="text-sm">{post.caption}</span>
          </div>
        )}

        {/* Comments */}
        {showComments && (
          <div className="mt-2 space-y-2 max-h-48 overflow-y-auto">
            {comments.map((comment, idx) => (
              <div key={idx} className="text-sm">
                <span className="font-semibold mr-2">
                  {typeof comment.user === 'object' ? comment.user.username : 'User'}
                </span>
                <span>{comment.text}</span>
              </div>
            ))}
          </div>
        )}

        {/* Add Comment */}
        <form onSubmit={handleComment} className="mt-2 flex">
          <input
            type="text"
            placeholder="Add a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="flex-1 border-none focus:outline-none text-sm"
          />
          <button
            type="submit"
            className="text-indigo-600 font-semibold text-sm"
          >
            Post
          </button>
        </form>

        {/* Timestamp */}
        <div className="text-xs text-gray-500 mt-1">
          {formatDate(post.createdAt)}
        </div>
      </div>
    </div>
  );
};

export default PostCard;

