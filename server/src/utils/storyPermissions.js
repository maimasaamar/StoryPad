export const getStoryAccessRole = (story, userId) => {
  if (!story || !userId) return null;

  if (story.author?.toString() === userId.toString()) {
    return 'owner';
  }

  const collaborator = story.collaborators?.find(
    collab => collab.user?.toString() === userId.toString()
  );

  return collaborator?.role || null;
};

export const canViewStory = (story, userId) => {
  const role = getStoryAccessRole(story, userId);
  return role === 'owner' || role === 'editor' || role === 'viewer';
};

export const canEditStory = (story, userId) => {
  const role = getStoryAccessRole(story, userId);
  return role === 'owner' || role === 'editor';
};
