/* ============================================================================
   CIF SLIDES REUSABLE FRAMEWORK MODULE — CIFComprehensionContract (v1.0)
   Codifies "VISUAL COMPREHENSION WITHOUT NARRATION" for future CIF presentations:
   - Adaptive Audience Comprehension Contract (genre-aware, never rigid!)
   - Causal Storytelling Protocol validator (Context -> Disruption -> Consequence -> Decision -> Mechanism -> Outcome)
   - Speaker Dependency Audit helper (detects SPEAKER_ONLY_RISK causal gaps)
   - Honest Silent Comprehension Benchmark formatter (strict AI_ESTIMATED / UNVALIDATED_BY_HUMANS tagging)
   ============================================================================ */
(function (global) {
  'use strict';

  var PROFILES = {
    EDUCATIONAL_CAUSAL: {
      id: 'EDUCATIONAL_CAUSAL',
      silentClarityTarget: 0.90,
      maxSpeakerOnlyCausalLinks: 0,
      requireSequentialMechanism: true,
      requireTimelineAnchors: true
    },
    DOCUMENTARY_NARRATIVE: {
      id: 'DOCUMENTARY_NARRATIVE',
      silentClarityTarget: 0.75,
      maxSpeakerOnlyCausalLinks: 1,
      requireSequentialMechanism: true,
      requireTimelineAnchors: true
    },
    EXECUTIVE_PITCH: {
      id: 'EXECUTIVE_PITCH',
      silentClarityTarget: 0.80,
      maxSpeakerOnlyCausalLinks: 0,
      requireSequentialMechanism: false,
      requireTimelineAnchors: false
    },
    KEYNOTE_POETIC: {
      id: 'KEYNOTE_POETIC',
      silentClarityTarget: 0.50,
      maxSpeakerOnlyCausalLinks: 2,
      requireSequentialMechanism: false,
      requireTimelineAnchors: false
    }
  };

  var CAUSAL_STAGES = [
    'context',
    'disruption',
    'consequence',
    'decision',
    'mechanism',
    'outcome'
  ];

  function createContract(spec) {
    spec = spec || {};
    var profile = PROFILES[spec.profile] || PROFILES.EDUCATIONAL_CAUSAL;
    return {
      schemaVersion: 'cif-comprehension-contract/v1.0',
      deckId: String(spec.deckId || 'untitled-deck'),
      profile: profile,
      questions: Array.isArray(spec.questions) ? spec.questions.slice() : [],
      causalChains: Array.isArray(spec.causalChains) ? spec.causalChains.slice() : [],
      entityDistinctions: Array.isArray(spec.entityDistinctions) ? spec.entityDistinctions.slice() : [],
      timelineAnchors: Array.isArray(spec.timelineAnchors) ? spec.timelineAnchors.slice() : []
    };
  }

  /**
   * Audits declared claims/beats for speaker-only dependency risks.
   * Each item: { id, sceneId, claim, isCausalHinge, visualStatus: 'VISUAL_SELF_EVIDENT'|'AUDIO_ASSISTED'|'SPEAKER_ONLY_RISK' }
   */
  function auditSpeakerDependency(contract, items) {
    items = Array.isArray(items) ? items : [];
    var total = items.length;
    var selfEvident = 0, audioAssisted = 0, speakerOnly = 0;
    var blockers = [];

    items.forEach(function (it) {
      var st = it.visualStatus || 'SPEAKER_ONLY_RISK';
      if (st === 'VISUAL_SELF_EVIDENT') selfEvident++;
      else if (st === 'AUDIO_ASSISTED') audioAssisted++;
      else {
        speakerOnly++;
        if (it.isCausalHinge) {
          blockers.push({
            id: it.id,
            sceneId: it.sceneId || '',
            claim: it.claim || '',
            reason: 'Causal hinge depends solely on spoken narration (SPEAKER_ONLY_RISK).'
          });
        }
      }
    });

    var limit = (contract && contract.profile) ? contract.profile.maxSpeakerOnlyCausalLinks : 0;
    return {
      passed: blockers.length <= limit,
      totalClaims: total,
      visualSelfEvident: selfEvident,
      audioAssisted: audioAssisted,
      speakerOnlyRisk: speakerOnly,
      causalBlockers: blockers
    };
  }

  /**
   * Evaluates Silent Comprehension Benchmark results with mandatory honesty tags.
   * verdicts: [{ id: 'Q1', status: 'PASS'|'PARTIAL'|'FAIL', evidenceFrames: [], note: '' }]
   */
  function evaluateSilentBenchmark(contract, verdicts, opts) {
    opts = opts || {};
    verdicts = Array.isArray(verdicts) ? verdicts : [];
    var passCount = verdicts.filter(function (v) { return v.status === 'PASS'; }).length;
    var partialCount = verdicts.filter(function (v) { return v.status === 'PARTIAL'; }).length;
    var failCount = verdicts.filter(function (v) { return v.status === 'FAIL'; }).length;
    var total = verdicts.length || 1;
    var ratio = passCount / total;
    var target = (contract && contract.profile) ? contract.profile.silentClarityTarget : 0.90;
    var humanValidated = Boolean(opts.humanValidated);

    return {
      validationLabel: humanValidated ? 'HUMAN_VALIDATED' : 'AI_ESTIMATED',
      humanStatus: humanValidated ? 'VALIDATED_BY_HUMANS' : 'UNVALIDATED_BY_HUMANS',
      passCount: passCount,
      partialCount: partialCount,
      failCount: failCount,
      totalQuestions: verdicts.length,
      clarityScore: Number(ratio.toFixed(3)),
      targetScore: target,
      meetsTarget: ratio >= target && failCount === 0,
      failedOrPartial: verdicts.filter(function (v) { return v.status !== 'PASS'; }),
      verdicts: verdicts
    };
  }

  global.CIFComprehensionContract = {
    version: '1.0.0',
    PROFILES: PROFILES,
    CAUSAL_STAGES: CAUSAL_STAGES,
    createContract: createContract,
    auditSpeakerDependency: auditSpeakerDependency,
    evaluateSilentBenchmark: evaluateSilentBenchmark
  };
})(window);
