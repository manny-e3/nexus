import { Link } from 'react-router-dom';
import FollowButton from './FollowButton';

export interface UserCardData {
  id: number;
  name: string;
  headline?: string;
  bio?: string;
  followers_count: number | string;
  following_count: number | string;
  is_following: boolean;
}

interface Props {
  user: UserCardData;
  onFollowChange?: (id: number, isFollowing: boolean) => void;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function UserCard({ user, onFollowChange }: Props) {
  return (
    <article className="glass-card user-card fade-in">
      <div className="user-card-header">
        <Link to={`/users/${user.id}`} style={{ flexShrink: 0 }}>
          <div className="avatar avatar-md">{getInitials(user.name)}</div>
        </Link>

        <div className="user-card-info">
          <p className="user-card-name">
            <Link to={`/users/${user.id}`}>{user.name}</Link>
          </p>
          {user.headline && (
            <p className="user-card-headline">{user.headline}</p>
          )}
          {user.bio && <p className="user-card-bio">{user.bio}</p>}
        </div>
      </div>

      <div className="user-card-footer">
        <div className="user-card-stats">
          <div className="user-card-stat">
            <span className="user-card-stat-value">
              {Number(user.followers_count)}
            </span>
            <span className="user-card-stat-label">Followers</span>
          </div>
          <div className="user-card-stat">
            <span className="user-card-stat-value">
              {Number(user.following_count)}
            </span>
            <span className="user-card-stat-label">Following</span>
          </div>
        </div>

        <FollowButton
          userId={user.id}
          isFollowing={user.is_following}
          onChange={(following) => onFollowChange?.(user.id, following)}
        />
      </div>
    </article>
  );
}
