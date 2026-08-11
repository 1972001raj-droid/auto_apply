import React from 'react';
import type { MatchScore } from '@/types/job';
import { Progress } from '@/components/ui/Progress';
import { Badge } from '@/components/ui/Badge';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface ScoreBarProps {
  score: MatchScore;
  compact?: boolean;
}

const gradeVariant = {
  Excellent: 'success' as const,
  Good: 'primary' as const,
  Fair: 'warning' as const,
  Poor: 'danger' as const,
};

export const ScoreBar: React.FC<ScoreBarProps> = ({ score, compact = false }) => {
  const [expanded, setExpanded] = React.useState(false);

  return (
    <div className="score-bar">
      <div className="score-bar-header">
        <div className="score-bar-main">
          <Progress
            value={score.total}
            label={compact ? undefined : 'Match Score'}
            showLabel
            size={compact ? 'sm' : 'md'}
            animated
          />
          <Badge variant={gradeVariant[score.grade]} size="sm">
            {score.grade}
          </Badge>
        </div>
        {!compact && (
          <button
            className="score-expand-btn"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label="Toggle score breakdown"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            <span>{expanded ? 'Hide' : 'Details'}</span>
          </button>
        )}
      </div>

      {!compact && expanded && (
        <div className="score-breakdown">
          {/* Skill tags */}
          {score.matchingSkills.length > 0 && (
            <div className="score-skills">
              <span className="score-skills-label score-match">✅ Matching</span>
              <div className="score-tags">
                {score.matchingSkills.slice(0, 6).map((s) => (
                  <span key={s} className="score-tag score-tag-match">{s}</span>
                ))}
              </div>
            </div>
          )}
          {score.missingSkills.length > 0 && (
            <div className="score-skills">
              <span className="score-skills-label score-missing">❌ Missing</span>
              <div className="score-tags">
                {score.missingSkills.slice(0, 6).map((s) => (
                  <span key={s} className="score-tag score-tag-missing">{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Per-field breakdown */}
          <div className="score-fields">
            {score.breakdown.map((field) => (
              <div key={field.field} className="score-field">
                <div className="score-field-header">
                  <span className="score-field-label">{field.label}</span>
                  <span className="score-field-value">{field.rawScore}/100</span>
                </div>
                <Progress value={field.rawScore} size="sm" />
                <p className="score-field-desc">{field.explanation}</p>
              </div>
            ))}
          </div>

          {/* Qualification gaps */}
          {score.qualificationGaps.length > 0 && (
            <div className="score-gaps">
              <p className="score-gaps-title">⚠️ Qualification Notes</p>
              <ul>
                {score.qualificationGaps.map((gap, i) => (
                  <li key={i}>{gap}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {compact && (
        <p className="score-summary">{score.summary}</p>
      )}
    </div>
  );
};
