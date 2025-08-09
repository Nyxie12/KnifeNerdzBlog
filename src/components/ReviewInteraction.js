import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import {
  doc,
  updateDoc,
  onSnapshot,
  collection,
  query,
  orderBy,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import {
  Box,
  Button,
  TextField,
  List,
  ListItem,
  ListItemText,
  Typography,
  IconButton,
  Paper,
  Divider
} from '@mui/material';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';

export default function ReviewInteraction({ reviewId }) {
  const { currentUser } = useAuth();
  const [votes, setVotes] = useState({});
  const [userVote, setUserVote] = useState(0);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch votes and user vote
  useEffect(() => {
    const reviewRef = doc(db, 'reviews', reviewId);
    const unsubscribe = onSnapshot(reviewRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setVotes(data.votes || {});
        setUserVote(currentUser ? (data.votes?.[currentUser.uid] || 0) : 0);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [reviewId, currentUser]);

  // Fetch comments
  useEffect(() => {
    const commentsRef = collection(db, 'reviews', reviewId, 'comments');
    const q = query(commentsRef, orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, [reviewId]);

  const handleVote = async (value) => {
    if (!currentUser) return;
    const reviewRef = doc(db, 'reviews', reviewId);
    await updateDoc(reviewRef, {
      [`votes.${currentUser.uid}`]: value
    });
    setUserVote(value);
    setVotes(prev => ({ ...prev, [currentUser.uid]: value }));
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !currentUser) return;
    const commentsRef = collection(db, 'reviews', reviewId, 'comments');
    await addDoc(commentsRef, {
      userId: currentUser.uid,
      userName: currentUser.displayName || currentUser.email,
      text: newComment,
      parentId: null,
      createdAt: serverTimestamp()
    });
    setNewComment('');
  };

  const handleReply = async (parentId) => {
    if (!replyText.trim() || !currentUser) return;
    const commentsRef = collection(db, 'reviews', reviewId, 'comments');
    await addDoc(commentsRef, {
      userId: currentUser.uid,
      userName: currentUser.displayName || currentUser.email,
      text: replyText,
      parentId,
      createdAt: serverTimestamp()
    });
    setReplyText('');
    setReplyTo(null);
  };

  const voteScore = Object.values(votes).reduce((a, b) => a + b, 0);

  // Group comments by parentId
  const topLevelComments = comments.filter(c => !c.parentId);
  const replies = comments.filter(c => c.parentId);
  const getReplies = (parentId) => replies.filter(r => r.parentId === parentId);

  return (
    <Paper sx={{ p: 3, mt: 4 }} elevation={2}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <IconButton
          color={userVote === 1 ? 'primary' : 'default'}
          onClick={() => handleVote(1)}
          disabled={!currentUser}
        >
          <ThumbUpIcon />
        </IconButton>
        <Typography variant="h6">{voteScore}</Typography>
        <IconButton
          color={userVote === -1 ? 'error' : 'default'}
          onClick={() => handleVote(-1)}
          disabled={!currentUser}
        >
          <ThumbDownIcon />
        </IconButton>
        {!currentUser && (
          <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
            Log in to vote
          </Typography>
        )}
      </Box>
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" gutterBottom>Comments</Typography>
      <List>
        {topLevelComments.map((c) => (
          <Box key={c.id} sx={{ mb: 2 }}>
            <ListItem alignItems="flex-start">
              <ListItemText
                primary={c.text}
                secondary={
                  <>
                    <Typography component="span" variant="body2" color="text.primary">
                      {c.userName}
                    </Typography>
                    {c.createdAt &&
                      ` • ${c.createdAt.toDate ? c.createdAt.toDate().toLocaleString() : ''}`}
                  </>
                }
              />
              <Button size="small" onClick={() => setReplyTo(c.id)}>Reply</Button>
            </ListItem>
            {/* Replies */}
            <Box sx={{ pl: 4 }}>
              {getReplies(c.id).map((r) => (
                <ListItem key={r.id} alignItems="flex-start">
                  <ListItemText
                    primary={r.text}
                    secondary={
                      <>
                        <Typography component="span" variant="body2" color="text.primary">
                          {r.userName}
                        </Typography>
                        {r.createdAt &&
                          ` • ${r.createdAt.toDate ? r.createdAt.toDate().toLocaleString() : ''}`}
                      </>
                    }
                  />
                </ListItem>
              ))}
              {/* Reply input */}
              {replyTo === c.id && (
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Reply"
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleReply(c.id);
                      }
                    }}
                  />
                  <Button
                    variant="contained"
                    onClick={() => handleReply(c.id)}
                    disabled={!replyText.trim()}
                  >
                    Post
                  </Button>
                </Box>
              )}
            </Box>
          </Box>
        ))}
        {topLevelComments.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            No comments yet.
          </Typography>
        )}
      </List>
      {currentUser ? (
        <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
          <TextField
            fullWidth
            size="small"
            label="Add a comment"
            value={newComment}
            onChange={e => setNewComment(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleAddComment();
              }
            }}
          />
          <Button
            variant="contained"
            onClick={handleAddComment}
            disabled={!newComment.trim()}
          >
            Post
          </Button>
        </Box>
      ) : (
        <Typography variant="caption" color="text.secondary">
          Log in to comment
        </Typography>
      )}
    </Paper>
  );
} 