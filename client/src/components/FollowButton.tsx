import { useState } from 'react';
import { api } from '../api';

interface Props {
  userId: number;
  isFollowing: boolean;
  onChange?: (isFollowing: boolean) => void;
}

export default function FollowButton({ userId, isFollowing, onChange }: Props) {
  const [following, setFollowing] = useState(isFollowing);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    setLoading(true);
    try {
      if (following) {
        await api.delete(`/api/relationships/follow/${userId}`);
        setFollowing(false);
        onChange?.(false);
      } else {
        await api.post(`/api/relationships/follow/${userId}`, {});
        setFollowing(true);
        onChange?.(true);
      }
    } catch (err) {
      console.error('[FollowButton]', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      id={`follow-btn-${userId}`}
      className={`btn btn-sm ${following ? 'btn-ghost' : 'btn-primary'}`}
      onClick={toggle}
      disabled={loading}
      aria-label={following ? `Unfollow user ${userId}` : `Follow user ${userId}`}
    >
      {loading ? (
        <span
          className="spinner"
          style={{ width: 13, height: 13, borderWidth: '1.5px' }}
        />
      ) : following ? (
        '✓ Following'
      ) : (
        '+ Follow'
      )}
    </button>
  );
}
