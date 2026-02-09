
import { Participant, TechSkill, Team } from './types';

/**
 * A simplified K-Means/Heuristic algorithm to form "perfect" teams.
 */
export const formTeams = (participants: Participant[], teamSize: number): Team[] => {
  const numTeams = Math.ceil(participants.length / teamSize);
  const teams: Team[] = Array.from({ length: numTeams }, (_, i) => ({
    id: `team-${Math.random().toString(36).substr(2, 9)}`,
    name: `Team ${i + 1}`,
    members: [],
    messages: [],
    sharedFiles: []
  }));

  const sortedParticipants = [...participants].sort((a, b) => b.confidence - a.confidence);

  const skillBuckets: Record<string, Participant[]> = {};
  sortedParticipants.forEach(p => {
    const primarySkill = p.techSkills[0] || 'General';
    if (!skillBuckets[primarySkill]) skillBuckets[primarySkill] = [];
    skillBuckets[primarySkill].push(p);
  });

  const diversifiedList: Participant[] = [];
  const skillKeys = Object.keys(skillBuckets);
  let maxLen = Math.max(...skillKeys.map(k => skillBuckets[k].length));

  for (let i = 0; i < maxLen; i++) {
    for (const key of skillKeys) {
      if (skillBuckets[key][i]) {
        diversifiedList.push(skillBuckets[key][i]);
      }
    }
  }

  diversifiedList.forEach((p, index) => {
    const teamIndex = index % numTeams;
    teams[teamIndex].members.push({ ...p, teamId: teams[teamIndex].id });
  });

  return teams;
};
