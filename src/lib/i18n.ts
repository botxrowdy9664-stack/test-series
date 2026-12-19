import type { Language, PaletteStatus, SubjectId } from '@/src/types';

export interface Translations {
  readonly brandName: string;
  readonly nav: {
    readonly home: string;
    readonly instructions: string;
    readonly attempt: string;
    readonly result: string;
    readonly bookmarks: string;
    readonly history: string;
  };
  readonly languageToggle: {
    readonly ariaLabel: string;
    readonly en: string;
    readonly hi: string;
  };
  readonly subjects: Record<SubjectId, string>;
  readonly paletteLegend: Record<PaletteStatus, string>;
  readonly common: {
    readonly testIdLabel: string;
    readonly backToHome: string;
    readonly minutesUnit: string;
    readonly questionsUnit: string;
    readonly marksUnit: string;
    readonly routePathLabel: string;
    readonly stepNotice: string;
  };
  readonly home: {
    readonly heading: string;
    readonly subtitle: string;
    readonly primaryCta: string;
    readonly examPatternTitle: string;
    readonly durationLabel: string;
    readonly questionsLabel: string;
    readonly marksLabel: string;
    readonly markingLabel: string;
    readonly routesTitle: string;
    readonly routesDescription: string;
    readonly subjectBreakdownTitle: string;
    readonly mcqShort: string;
    readonly numericalShort: string;
  };
  readonly instructions: {
    readonly heading: string;
    readonly subtitle: string;
    readonly readCarefully: string;
    readonly generalSectionTitle: string;
    readonly paletteSectionTitle: string;
    readonly paletteNote: string;
    readonly markingSectionTitle: string;
    readonly markingColumns: {
      readonly category: string;
      readonly marks: string;
    };
    readonly markingRows: {
      readonly correct: string;
      readonly incorrectMcq: string;
      readonly incorrectNumerical: string;
      readonly unattempted: string;
    };
    readonly subjectSummaryTitle: string;
    readonly subjectColumns: {
      readonly subject: string;
      readonly mcq: string;
      readonly numerical: string;
      readonly total: string;
    };
    readonly items: {
      readonly duration: string;
      readonly timer: string;
      readonly palette: string;
      readonly navigating: string;
      readonly answering: string;
      readonly reviewNote: string;
    };
    readonly candidatePanel: {
      readonly label: string;
      readonly guestName: string;
      readonly sessionIdLabel: string;
      readonly durationLabel: string;
      readonly totalQuestionsLabel: string;
      readonly totalMarksLabel: string;
    };
    readonly languageSelector: {
      readonly label: string;
      readonly helper: string;
      readonly optionEn: string;
      readonly optionHi: string;
    };
    readonly declaration: {
      readonly checkboxLabel: string;
    };
    readonly resumeBanner: {
      readonly title: string;
      readonly startedAtLabel: string;
      readonly description: string;
    };
    readonly startButton: string;
    readonly resumeButton: string;
    readonly backToHome: string;
  };
  readonly attempt: {
    readonly heading: string;
    readonly description: string;
    readonly activeAttemptTitle: string;
    readonly noAttemptTitle: string;
    readonly noAttemptDescription: string;
    readonly goToInstructions: string;
    readonly attemptIdLabel: string;
    readonly sessionIdLabel: string;
    readonly startedAtLabel: string;
    readonly statusLabel: string;
    readonly statusInProgress: string;
    readonly goToResult: string;
    readonly backToInstructions: string;
    readonly questionNumberPrefix: string;
    readonly marksPrefix: string;
    readonly questionTypeMcq: string;
    readonly questionTypeNumerical: string;
    readonly subjectsLabel: string;
    readonly candidateName: string;
    readonly paletteTitle: string;
    readonly paletteSectionSubtitle: string;
    readonly statusShort: Record<PaletteStatus, string>;
    readonly buttons: {
      readonly saveAndNext: string;
      readonly markForReviewAndNext: string;
      readonly clearResponse: string;
      readonly previous: string;
    };
    readonly numerical: {
      readonly inputLabel: string;
      readonly placeholder: string;
      readonly keypadLabel: string;
      readonly backspace: string;
      readonly clear: string;
      readonly minus: string;
      readonly decimal: string;
    };
    readonly mobilePaletteToggle: string;
    readonly timer: {
      readonly timeLeftLabel: string;
      readonly warningBanner: string;
      readonly criticalBanner: string;
    };
    readonly submit: {
      readonly button: string;
      readonly modalTitle: string;
      readonly confirmQuestion: string;
      readonly cancel: string;
      readonly confirm: string;
    };
    readonly integrity: {
      readonly tabSwitchWarning: string;
      readonly fullscreenExitWarning: string;
      readonly keyboardBlockedWarning: string;
      readonly contextMenuBlockedWarning: string;
      readonly dismiss: string;
    };
    readonly translationFallbackNotice: string;
  };
  readonly result: {
    readonly heading: string;
    readonly description: string;
    readonly retakeRoute: string;
    readonly submittedTitle: string;
    readonly autoSubmittedNote: string;
    readonly startedAtLabel: string;
    readonly submittedAtLabel: string;
    readonly tabSwitchesLabel: string;
    readonly fullscreenExitsLabel: string;
    readonly noSubmissionTitle: string;
    readonly noSubmissionDescription: string;
    readonly goToInstructions: string;
    readonly cooldown: {
      readonly heading: string;
      readonly timerLabel: string;
      readonly bottomTitle: string;
      readonly bottomDescription: string;
    };
    readonly scorecard: {
      readonly title: string;
      readonly totalScoreLabel: string;
      readonly outOfPrefix: string;
      readonly percentageLabel: string;
      readonly accuracyLabel: string;
      readonly attemptedLabel: string;
      readonly correctLabel: string;
      readonly wrongLabel: string;
      readonly unattemptedLabel: string;
      readonly positiveMarksLabel: string;
      readonly negativeMarksLabel: string;
    };
    readonly subjectTable: {
      readonly title: string;
      readonly subject: string;
      readonly total: string;
      readonly attempted: string;
      readonly correct: string;
      readonly wrong: string;
      readonly unattempted: string;
      readonly score: string;
      readonly accuracy: string;
      readonly totalRow: string;
    };
    readonly review: {
      readonly title: string;
      readonly filterAriaLabel: string;
      readonly filters: {
        readonly all: string;
        readonly correct: string;
        readonly wrong: string;
        readonly unattempted: string;
      };
      readonly outcomeLabels: {
        readonly correct: string;
        readonly wrong: string;
        readonly unattempted: string;
      };
      readonly studentAnswerLabel: string;
      readonly correctAnswerLabel: string;
      readonly notAnswered: string;
      readonly solutionLabel: string;
      readonly solutionUnavailable: string;
      readonly solutionFallbackNotice: string;
      readonly marksAwardedLabel: string;
      readonly timeSpentLabel: string;
      readonly optionPrefix: string;
      readonly emptyFilterTitle: string;
      readonly emptyFilterDescription: string;
    };
    readonly actions: {
      readonly retestWrong: string;
      readonly downloadPdf: string;
      readonly allCorrectNoRetest: string;
    };
    readonly difficultyLabels: {
      readonly easy: string;
      readonly medium: string;
      readonly hard: string;
    };
    readonly mistakeTags: {
      readonly label: string;
      readonly concept: string;
      readonly calculation: string;
      readonly silly: string;
      readonly savedHint: string;
    };
    readonly analysis: {
      readonly sectionTitle: string;
      readonly marksLostLabel: string;
      readonly marksLostSubtext: string;
      readonly totalTimeLabel: string;
      readonly avgTimeLabel: string;
      readonly slowCountLabel: string;
      readonly weakAreasTitle: string;
      readonly weakAreasSubtitle: string;
      readonly noWeakAreas: string;
      readonly suggestions: {
        readonly revise_concepts: string;
        readonly reduce_negative: string;
        readonly attempt_more: string;
        readonly practice_speed: string;
      };
      readonly charts: {
        readonly subjectScoreTitle: string;
        readonly subjectScoreSubtitle: string;
        readonly timePerQuestionTitle: string;
        readonly timePerQuestionSubtitle: string;
        readonly scoreSeries: string;
        readonly maxScoreSeries: string;
        readonly secondsLabel: string;
        readonly thresholdLabel: string;
      };
      readonly chapterTable: {
        readonly title: string;
        readonly subtitle: string;
        readonly chapter: string;
        readonly subject: string;
        readonly attempted: string;
        readonly correct: string;
        readonly wrong: string;
        readonly accuracy: string;
        readonly status: string;
        readonly weakTag: string;
        readonly strongTag: string;
      };
      readonly difficultySection: {
        readonly title: string;
        readonly level: string;
        readonly total: string;
        readonly correct: string;
        readonly wrong: string;
        readonly unattempted: string;
        readonly accuracy: string;
        readonly score: string;
      };
      readonly timeSection: {
        readonly title: string;
        readonly subjectAvgTitle: string;
        readonly slowQuestionsTitle: string;
        readonly slowThresholdNote: string;
        readonly noSlowQuestions: string;
        readonly avgPerQuestion: string;
        readonly totalTime: string;
      };
    };
  };
  readonly notFound: {
    readonly heading: string;
    readonly description: string;
    readonly returnHome: string;
  };
  readonly study: {
    readonly countdown: {
      readonly eyebrow: string;
      readonly days: string;
      readonly hours: string;
      readonly minutes: string;
      readonly seconds: string;
      readonly expired: string;
      readonly editableNote: string;
    };
    readonly testTypes: {
      readonly heading: string;
      readonly subtitle: string;
      readonly fullMock: string;
      readonly subjectWise: string;
      readonly chapterWise: string;
      readonly fullMockTitle: string;
      readonly fullMockDesc: string;
      readonly startFullMock: string;
      readonly startTest: string;
      readonly allSubjects: string;
      readonly questionCountSingle: string;
      readonly questionsCount: string;
      readonly durationApprox: string;
      readonly paperCountSingle: string;
      readonly papersCount: string;
      readonly localOnlyNote: string;
      readonly statusNotStarted: string;
      readonly statusInProgress: string;
      readonly statusCompleted: string;
      readonly resumePaper: string;
      readonly retakePaper: string;
      readonly viewResult: string;
      readonly bestScoreInline: string;
    };
    readonly quickLinks: {
      readonly bookmarksTitle: string;
      readonly bookmarksDesc: string;
      readonly savedCount: string;
      readonly historyTitle: string;
      readonly historyDesc: string;
      readonly attemptsCount: string;
    };
    readonly bookmarks: {
      readonly heading: string;
      readonly subtitle: string;
      readonly remove: string;
      readonly clearAll: string;
      readonly bookmarkAdd: string;
      readonly bookmarkSaved: string;
      readonly emptyTitle: string;
      readonly emptyDescription: string;
      readonly startPractice: string;
      readonly correctAnswer: string;
      readonly showSolution: string;
      readonly hideSolution: string;
    };
    readonly history: {
      readonly heading: string;
      readonly subtitle: string;
      readonly totalAttempts: string;
      readonly bestScore: string;
      readonly avgAccuracy: string;
      readonly avgScore: string;
      readonly progressChartTitle: string;
      readonly progressChartSubtitle: string;
      readonly scorePctSeries: string;
      readonly accuracySeries: string;
      readonly attemptLabelPrefix: string;
      readonly tableTitle: string;
      readonly columns: {
        readonly date: string;
        readonly test: string;
        readonly score: string;
        readonly accuracy: string;
        readonly outcome: string;
        readonly action: string;
      };
      readonly viewResult: string;
      readonly retestBadge: string;
      readonly autoSubmittedBadge: string;
      readonly emptyTitle: string;
      readonly emptyDescription: string;
      readonly takeFirstTest: string;
    };
    readonly tools: {
      readonly decreaseFont: string;
      readonly increaseFont: string;
    };
  };
  readonly fullscreenGate: {
    readonly title: string;
    readonly description: string;
    readonly button: string;
    readonly unsupportedError: string;
    readonly failedError: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'JEE Main CBT',
    nav: {
      home: 'Home',
      instructions: 'Instructions',
      attempt: 'Attempt',
      result: 'Result',
      bookmarks: 'Bookmarks',
      history: 'History',
    },
    languageToggle: {
      ariaLabel: 'Select display language',
      en: 'EN',
      hi: 'हिन्दी',
    },
    subjects: {
      physics: 'Physics',
      chemistry: 'Chemistry',
      mathematics: 'Mathematics',
    },
    paletteLegend: {
      not_visited: 'You have not visited the question yet.',
      not_answered: 'You have not answered the question.',
      answered: 'You have answered the question.',
      marked_for_review:
        'You have NOT answered the question, but have marked the question for review.',
      answered_and_marked:
        'The question(s) "Answered and Marked for Review" will be considered for evaluation.',
    },
    common: {
      testIdLabel: 'Test ID',
      backToHome: 'Back to Home',
      minutesUnit: 'min',
      questionsUnit: 'questions',
      marksUnit: 'marks',
      routePathLabel: 'Route',
      stepNotice: 'Route placeholder — feature will be implemented in an upcoming step.',
    },
    home: {
      heading: 'JEE Main Mock Test Platform',
      subtitle:
        'A no-login NTA-style computer-based test workspace with strict bilingual support and centralized exam configuration.',
      primaryCta: 'Open Instructions Route',
      examPatternTitle: 'Exam Configuration',
      durationLabel: 'Duration',
      questionsLabel: 'Total Questions',
      marksLabel: 'Total Marks',
      markingLabel: 'Marking Scheme',
      routesTitle: 'Configured Routes',
      routesDescription:
        'Navigate between the four application routes below to verify client-side routing.',
      subjectBreakdownTitle: 'Section Structure',
      mcqShort: 'MCQ',
      numericalShort: 'Numerical',
    },
    instructions: {
      heading: 'General Instructions',
      subtitle: 'Please read the instructions carefully before starting the test.',
      readCarefully: 'Please read the instructions carefully',
      generalSectionTitle: '1. General Instructions',
      paletteSectionTitle: '2. Question Palette Symbols',
      paletteNote:
        'The Question Palette displayed on the right side of the exam screen shows the status of each question using the following symbols:',
      markingSectionTitle: '3. Marking Scheme',
      markingColumns: {
        category: 'Response Type',
        marks: 'Marks',
      },
      markingRows: {
        correct: 'Correct Answer',
        incorrectMcq: 'Incorrect Answer (MCQ)',
        incorrectNumerical: 'Incorrect Answer (Numerical)',
        unattempted: 'Unattempted Question',
      },
      subjectSummaryTitle: '4. Subject-wise Question Distribution',
      subjectColumns: {
        subject: 'Subject',
        mcq: 'MCQ',
        numerical: 'Numerical',
        total: 'Total',
      },
      items: {
        duration: 'Total duration of examination is {duration} minutes ({questions} questions, {marks} marks).',
        timer:
          'The clock will be set at the server. The countdown timer at the top right corner of the screen will display the remaining time available to complete the examination. When the timer reaches zero, the examination will end by itself.',
        palette:
          'You can use the Question Palette to jump directly to any question across Physics, Chemistry, and Mathematics.',
        navigating:
          'Click Save & Next to save your answer for the current question and move to the next question. Clicking Mark for Review & Next flags the question for later review.',
        answering:
          'For Multiple Choice Questions (MCQ), select one option among the four given choices. For Numerical Value questions, enter your numeric answer using the provided input.',
        reviewNote:
          'Note that if a question is marked for review after selecting an answer, that response will be considered for final evaluation.',
      },
      candidatePanel: {
        label: 'Candidate Summary',
        guestName: 'Guest Candidate',
        sessionIdLabel: 'Session ID',
        durationLabel: 'Duration',
        totalQuestionsLabel: 'Questions',
        totalMarksLabel: 'Max Marks',
      },
      languageSelector: {
        label: 'Choose your default language:',
        helper: 'All instructions and exam controls will appear in the selected language.',
        optionEn: 'English',
        optionHi: 'हिन्दी (Hindi)',
      },
      declaration: {
        checkboxLabel:
          'I have read and understood the instructions. I agree that I will abide by the exam rules and marking scheme described above.',
      },
      resumeBanner: {
        title: 'Unfinished attempt found for this test',
        startedAtLabel: 'Started',
        description:
          'You can resume your existing attempt right where you left off without resetting your start time.',
      },
      startButton: 'Start Test',
      resumeButton: 'Resume Test',
      backToHome: 'Back to Home',
    },
    attempt: {
      heading: 'Test Attempt Workspace',
      description: 'NTA-style computer-based test interface.',
      activeAttemptTitle: 'Active Attempt Details',
      noAttemptTitle: 'No active attempt found',
      noAttemptDescription:
        'Start this test from the instructions page to begin answering questions.',
      goToInstructions: 'Go to Instructions',
      attemptIdLabel: 'Attempt ID',
      sessionIdLabel: 'Session ID',
      startedAtLabel: 'Started At',
      statusLabel: 'Status',
      statusInProgress: 'In Progress',
      goToResult: 'Proceed to Result Route',
      backToInstructions: 'Back to Instructions',
      questionNumberPrefix: 'Question No.',
      marksPrefix: 'Marks',
      questionTypeMcq: 'Single Choice MCQ',
      questionTypeNumerical: 'Numerical Value',
      subjectsLabel: 'Subjects',
      candidateName: 'Guest Candidate',
      paletteTitle: 'Question Palette',
      paletteSectionSubtitle: 'Choose a Question',
      statusShort: {
        not_visited: 'Not Visited',
        not_answered: 'Not Answered',
        answered: 'Answered',
        marked_for_review: 'Marked for Review',
        answered_and_marked: 'Answered & Marked for Review',
      },
      buttons: {
        saveAndNext: 'Save & Next',
        markForReviewAndNext: 'Mark for Review & Next',
        clearResponse: 'Clear Response',
        previous: 'Previous',
      },
      numerical: {
        inputLabel: 'Enter Numerical Answer',
        placeholder: 'Use on-screen keypad',
        keypadLabel: 'On-screen numeric keypad',
        backspace: 'Backspace',
        clear: 'Clear All',
        minus: 'Minus',
        decimal: 'Decimal point',
      },
      mobilePaletteToggle: 'Question Palette',
      timer: {
        timeLeftLabel: 'Time Left',
        warningBanner: 'Less than {minutes} minutes remaining. Please review your answers.',
        criticalBanner: 'Final {minutes} minutes remaining. The test will auto-submit when time expires.',
      },
      submit: {
        button: 'Submit',
        modalTitle: 'Submit Test',
        confirmQuestion: 'Are you sure you want to submit the test? You cannot edit your answers after submitting.',
        cancel: 'Cancel',
        confirm: 'Submit',
      },
      integrity: {
        tabSwitchWarning: 'Tab switch detected ({count}). Please stay on the exam screen.',
        fullscreenExitWarning: 'Fullscreen exited ({count}). Return to fullscreen for the real exam experience.',
        keyboardBlockedWarning: 'Keyboard is disabled during the test. Please use only your mouse or touchpad.',
        contextMenuBlockedWarning: 'Right-click, copy, and paste are disabled during the test.',
        dismiss: 'Dismiss',
      },
      translationFallbackNotice: 'Hindi translation is unavailable for this question. Showing English.',
    },
    result: {
      heading: 'Test Result & Analysis',
      description:
        'Detailed scorecard, subject-wise accuracy breakdown, and bilingual question-wise solutions.',
      retakeRoute: 'Open Instructions Again',
      submittedTitle: 'Submission Record',
      autoSubmittedNote: 'This test was automatically submitted because time expired.',
      startedAtLabel: 'Started At',
      submittedAtLabel: 'Submitted At',
      tabSwitchesLabel: 'Tab Switches',
      fullscreenExitsLabel: 'Fullscreen Exits',
      noSubmissionTitle: 'No submitted attempt found',
      noSubmissionDescription: 'Complete and submit a test attempt to view your scorecard and solutions here.',
      goToInstructions: 'Go to Instructions',
      cooldown: {
        heading: 'Paper Submitted',
        timerLabel: 'Your result will appear in',
        bottomTitle: 'What happens after the countdown?',
        bottomDescription:
          'As soon as the 2-minute countdown ends, your complete result—scorecard, subject-wise performance, weak chapter analysis, and question-by-question review—will automatically open on this screen.',
      },
      scorecard: {
        title: 'Scorecard',
        totalScoreLabel: 'Total Score',
        outOfPrefix: 'out of',
        percentageLabel: 'Percentage',
        accuracyLabel: 'Accuracy',
        attemptedLabel: 'Attempted',
        correctLabel: 'Correct',
        wrongLabel: 'Wrong',
        unattemptedLabel: 'Unattempted',
        positiveMarksLabel: 'Positive Marks',
        negativeMarksLabel: 'Negative Marks',
      },
      subjectTable: {
        title: 'Subject-wise Performance',
        subject: 'Subject',
        total: 'Total',
        attempted: 'Attempted',
        correct: 'Correct',
        wrong: 'Wrong',
        unattempted: 'Unattempted',
        score: 'Score',
        accuracy: 'Accuracy',
        totalRow: 'Total',
      },
      review: {
        title: 'Question-wise Review',
        filterAriaLabel: 'Filter questions by outcome',
        filters: {
          all: 'All',
          correct: 'Correct',
          wrong: 'Wrong',
          unattempted: 'Unattempted',
        },
        outcomeLabels: {
          correct: 'Correct',
          wrong: 'Wrong',
          unattempted: 'Unattempted',
        },
        studentAnswerLabel: 'Your Answer',
        correctAnswerLabel: 'Correct Answer',
        notAnswered: 'Not Answered',
        solutionLabel: 'Solution',
        solutionUnavailable: 'Solution is not available for this question.',
        solutionFallbackNotice: 'Hindi solution is unavailable for this question. Showing English.',
        marksAwardedLabel: 'Marks',
        timeSpentLabel: 'Time Spent',
        optionPrefix: 'Option',
        emptyFilterTitle: 'No questions match this filter',
        emptyFilterDescription: 'Try selecting another filter tab to review other questions.',
      },
      actions: {
        retestWrong: 'Retest Wrong Questions',
        downloadPdf: 'Download Result as PDF',
        allCorrectNoRetest: 'All questions answered correctly!',
      },
      difficultyLabels: {
        easy: 'Easy',
        medium: 'Medium',
        hard: 'Hard',
      },
      mistakeTags: {
        label: 'Tag mistake:',
        concept: 'Concept mistake',
        calculation: 'Calculation mistake',
        silly: 'Silly mistake',
        savedHint: 'Saved',
      },
      analysis: {
        sectionTitle: 'Performance Analysis',
        marksLostLabel: 'Marks Lost to Negative Marking',
        marksLostSubtext: '{count} wrong responses deducted',
        totalTimeLabel: 'Total Tracked Time',
        avgTimeLabel: 'Avg Time / Question',
        slowCountLabel: 'Slow Questions (≥{seconds}s)',
        weakAreasTitle: 'Weak Areas',
        weakAreasSubtitle: 'Top 3 chapters needing focused revision',
        noWeakAreas: 'No weak chapters detected — excellent accuracy across the board.',
        suggestions: {
          revise_concepts: 'Revise core formulas and solve 10 foundational examples before retesting.',
          reduce_negative: 'Slow down on final option checks to stop losing marks to negative marking.',
          attempt_more: 'Practice timed drills to attempt at least one question from this chapter.',
          practice_speed: 'Review solved steps and practice faster shortcut identification.',
        },
        charts: {
          subjectScoreTitle: 'Subject-wise Score Comparison',
          subjectScoreSubtitle: 'Scored marks vs. maximum marks per subject',
          timePerQuestionTitle: 'Time Spent per Question (seconds)',
          timePerQuestionSubtitle: 'Highlighted bars exceed the {seconds}s pacing threshold',
          scoreSeries: 'Score',
          maxScoreSeries: 'Max Score',
          secondsLabel: 'Seconds',
          thresholdLabel: '{seconds}s limit',
        },
        chapterTable: {
          title: 'Chapter-wise Accuracy',
          subtitle: 'Chapters below {threshold}% accuracy or unattempted are highlighted as weak',
          chapter: 'Chapter',
          subject: 'Subject',
          attempted: 'Attempted',
          correct: 'Correct',
          wrong: 'Wrong',
          accuracy: 'Accuracy',
          status: 'Status',
          weakTag: 'Weak',
          strongTag: 'On track',
        },
        difficultySection: {
          title: 'Difficulty-wise Performance',
          level: 'Difficulty',
          total: 'Total',
          correct: 'Correct',
          wrong: 'Wrong',
          unattempted: 'Unattempted',
          accuracy: 'Accuracy',
          score: 'Score',
        },
        timeSection: {
          title: 'Time Analysis',
          subjectAvgTitle: 'Average Time per Subject',
          slowQuestionsTitle: 'Questions Where You Spent Too Long',
          slowThresholdNote: 'Questions taking {seconds}s or more',
          noSlowQuestions: 'No questions exceeded the {seconds}s threshold.',
          avgPerQuestion: 'Avg / Q',
          totalTime: 'Total',
        },
      },
    },
    notFound: {
      heading: 'Page Not Found',
      description: 'The route you requested does not exist in this application.',
      returnHome: 'Return to Home',
    },
    study: {
      countdown: {
        eyebrow: 'Next JEE Main Countdown',
        days: 'Days',
        hours: 'Hours',
        minutes: 'Min',
        seconds: 'Sec',
        expired: 'Session date has arrived — best of luck!',
        editableNote: 'Target date configurable in src/config/exam.ts',
      },
      testTypes: {
        heading: 'Choose Test Mode',
        subtitle: 'Practice with a full mock paper, focus on a single subject, or drill one chapter at a time.',
        fullMock: 'Full Mock',
        subjectWise: 'Subject-wise',
        chapterWise: 'Chapter-wise',
        fullMockTitle: 'JEE Main Sample Mock Test 1',
        fullMockDesc: 'Complete bilingual practice paper spanning Physics, Chemistry, and Mathematics with MCQ and Numerical sections.',
        startFullMock: 'Start Full Mock',
        startTest: 'Start Test',
        allSubjects: 'All Subjects',
        questionCountSingle: '1 question',
        questionsCount: '{count} questions',
        durationApprox: '~{minutes} min',
        paperCountSingle: '1 paper available',
        papersCount: '{count} papers available',
        localOnlyNote: 'All progress, answers, and bookmarks are saved locally in this browser.',
        statusNotStarted: 'Not Started',
        statusInProgress: 'In Progress',
        statusCompleted: 'Completed',
        resumePaper: 'Resume Test',
        retakePaper: 'Retake',
        viewResult: 'View Result',
        bestScoreInline: 'Best: {score}/{max} ({pct}%)',
      },
      quickLinks: {
        bookmarksTitle: 'Bookmarked Questions',
        bookmarksDesc: 'Review saved formulas, tricky problems, and bilingual solutions.',
        savedCount: '{count} saved',
        historyTitle: 'Test History',
        historyDesc: 'Track scores, accuracy trends, and past attempts on this device.',
        attemptsCount: '{count} attempts',
      },
      bookmarks: {
        heading: 'Bookmarked Questions',
        subtitle: 'Questions you saved during tests or result reviews for focused revision.',
        remove: 'Remove',
        clearAll: 'Clear All',
        bookmarkAdd: 'Bookmark',
        bookmarkSaved: 'Saved',
        emptyTitle: 'No bookmarked questions yet',
        emptyDescription: 'Click Bookmark on any question during a test or review to save it here.',
        startPractice: 'Start a Mock Test',
        correctAnswer: 'Correct Answer',
        showSolution: 'Show Solution',
        hideSolution: 'Hide Solution',
      },
      history: {
        heading: 'Test History',
        subtitle: 'All completed attempts stored on this device along with your progress trend.',
        totalAttempts: 'Completed Tests',
        bestScore: 'Best Score %',
        avgAccuracy: 'Avg Accuracy',
        avgScore: 'Avg Score %',
        progressChartTitle: 'Progress Over Time',
        progressChartSubtitle: 'Score percentage and accuracy across submitted attempts',
        scorePctSeries: 'Score %',
        accuracySeries: 'Accuracy %',
        attemptLabelPrefix: 'Attempt',
        tableTitle: 'Past Attempts',
        columns: {
          date: 'Date',
          test: 'Test',
          score: 'Score',
          accuracy: 'Accuracy',
          outcome: 'C / W / U',
          action: 'Report',
        },
        viewResult: 'View Result',
        retestBadge: 'Retest',
        autoSubmittedBadge: 'Auto-submitted',
        emptyTitle: 'No completed tests yet',
        emptyDescription: 'Submit your first mock test to start tracking your score history and progress chart.',
        takeFirstTest: 'Take a Mock Test',
      },
      tools: {
        decreaseFont: 'Decrease font size',
        increaseFont: 'Increase font size',
      },
    },
    fullscreenGate: {
      title: 'Fullscreen Mode Required',
      description:
        'This website runs strictly in fullscreen mode. Click below to enter fullscreen and continue.',
      button: 'Enter Fullscreen',
      unsupportedError:
        'Fullscreen mode is not supported or allowed in this browser environment.',
      failedError:
        'Could not enter fullscreen mode. Please allow fullscreen permissions and click the button again.',
    },
  },
  hi: {
    brandName: 'जेईई मेन सीबीटी',
    nav: {
      home: 'होम',
      instructions: 'निर्देश',
      attempt: 'परीक्षा',
      result: 'परिणाम',
      bookmarks: 'बुकमार्क',
      history: 'इतिहास',
    },
    languageToggle: {
      ariaLabel: 'प्रदर्शन भाषा चुनें',
      en: 'EN',
      hi: 'हिन्दी',
    },
    subjects: {
      physics: 'भौतिक विज्ञान',
      chemistry: 'रसायन विज्ञान',
      mathematics: 'गणित',
    },
    paletteLegend: {
      not_visited: 'आप अभी तक प्रश्न पर नहीं गए हैं।',
      not_answered: 'आपने प्रश्न का उत्तर नहीं दिया है।',
      answered: 'आपने प्रश्न का उत्तर दे दिया है।',
      marked_for_review:
        'आपने प्रश्न का उत्तर नहीं दिया है, लेकिन प्रश्न को पुनर्विचार के लिए चिह्नित किया है।',
      answered_and_marked:
        'जिन प्रश्नों का "उत्तर दिया और पुनर्विचार के लिए चिह्नित" किया गया है, उन्हें मूल्यांकन में शामिल किया जाएगा।',
    },
    common: {
      testIdLabel: 'टेस्ट आईडी',
      backToHome: 'होम पर लौटें',
      minutesUnit: 'मिनट',
      questionsUnit: 'प्रश्न',
      marksUnit: 'अंक',
      routePathLabel: 'रूट',
      stepNotice: 'रूट प्लेसहोल्डर — यह सुविधा अगले चरण में जोड़ी जाएगी।',
    },
    home: {
      heading: 'जेईई मेन मॉक टेस्ट प्लेटफ़ॉर्म',
      subtitle:
        'बिना लॉगिन वाला एनटीए-शैली का कंप्यूटर आधारित टेस्ट प्लेटफ़ॉर्म, द्विभाषी समर्थन और केंद्रीकृत परीक्षा नियमों के साथ।',
      primaryCta: 'निर्देश रूट खोलें',
      examPatternTitle: 'परीक्षा विन्यास',
      durationLabel: 'अवधि',
      questionsLabel: 'कुल प्रश्न',
      marksLabel: 'कुल अंक',
      markingLabel: 'अंकन योजना',
      routesTitle: 'कॉन्फ़िगर किए गए रूट',
      routesDescription:
        'क्लाइंट-साइड राउटिंग की जाँच के लिए नीचे दिए गए चारों रूट पर जाएँ।',
      subjectBreakdownTitle: 'अनुभाग संरचना',
      mcqShort: 'बहुविकल्पीय',
      numericalShort: 'संख्यात्मक',
    },
    instructions: {
      heading: 'सामान्य निर्देश',
      subtitle: 'परीक्षा शुरू करने से पहले कृपया सभी निर्देशों को ध्यानपूर्वक पढ़ें।',
      readCarefully: 'कृपया निर्देशों को ध्यानपूर्वक पढ़ें',
      generalSectionTitle: '1. सामान्य निर्देश',
      paletteSectionTitle: '2. प्रश्न पैलेट के प्रतीक',
      paletteNote:
        'परीक्षा स्क्रीन के दाईं ओर प्रदर्शित प्रश्न पैलेट निम्नलिखित प्रतीकों द्वारा प्रत्येक प्रश्न की स्थिति दर्शाता है:',
      markingSectionTitle: '3. अंकन योजना',
      markingColumns: {
        category: 'उत्तर प्रकार',
        marks: 'अंक',
      },
      markingRows: {
        correct: 'सही उत्तर',
        incorrectMcq: 'गलत उत्तर (बहुविकल्पीय)',
        incorrectNumerical: 'गलत उत्तर (संख्यात्मक)',
        unattempted: 'अनुत्तरित प्रश्न',
      },
      subjectSummaryTitle: '4. विषय-वार प्रश्न वितरण',
      subjectColumns: {
        subject: 'विषय',
        mcq: 'बहुविकल्पीय',
        numerical: 'संख्यात्मक',
        total: 'कुल',
      },
      items: {
        duration:
          'परीक्षा की कुल अवधि {duration} मिनट है ({questions} प्रश्न, {marks} अंक)।',
        timer:
          'घड़ी सर्वर द्वारा निर्धारित की जाएगी। स्क्रीन के ऊपर दाएँ कोने में टाइमर शेष समय दिखाएगा। समय समाप्त होते ही परीक्षा स्वतः समाप्त हो जाएगी।',
        palette:
          'आप भौतिक विज्ञान, रसायन विज्ञान और गणित के किसी भी प्रश्न पर सीधे जाने के लिए प्रश्न पैलेट का उपयोग कर सकते हैं।',
        navigating:
          'वर्तमान प्रश्न का उत्तर सहेजने और अगले प्रश्न पर जाने के लिए "सहेजें और आगे बढ़ें" चुनें। बाद में जाँचने के लिए "पुनर्विचार हेतु चिह्नित करें" का उपयोग करें।',
        answering:
          'बहुविकल्पीय प्रश्नों (MCQ) के लिए दिए गए चार विकल्पों में से एक चुनें। संख्यात्मक प्रश्नों के लिए दिए गए इनपुट बॉक्स में संख्या दर्ज करें।',
        reviewNote:
          'ध्यान दें कि उत्तर चुनने के बाद यदि कोई प्रश्न पुनर्विचार के लिए चिह्नित है, तो वह उत्तर अंतिम मूल्यांकन में गिना जाएगा।',
      },
      candidatePanel: {
        label: 'अभ्यर्थी विवरण',
        guestName: 'अतिथि अभ्यर्थी',
        sessionIdLabel: 'सत्र आईडी',
        durationLabel: 'अवधि',
        totalQuestionsLabel: 'प्रश्न',
        totalMarksLabel: 'अधिकतम अंक',
      },
      languageSelector: {
        label: 'अपनी डिफ़ॉल्ट भाषा चुनें:',
        helper: 'सभी निर्देश और परीक्षा नियंत्रण चयनित भाषा में दिखाई देंगे।',
        optionEn: 'English (अंग्रेज़ी)',
        optionHi: 'हिन्दी',
      },
      declaration: {
        checkboxLabel:
          'मैंने निर्देशों को पढ़ और समझ लिया है। मैं ऊपर वर्णित परीक्षा नियमों और अंकन योजना का पालन करने के लिए सहमत हूँ।',
      },
      resumeBanner: {
        title: 'इस टेस्ट के लिए अधूरा प्रयास मिला',
        startedAtLabel: 'प्रारंभ समय',
        description:
          'आप प्रारंभ समय रीसेट किए बिना अपने मौजूदा प्रयास को वहीं से जारी रख सकते हैं।',
      },
      startButton: 'परीक्षा शुरू करें',
      resumeButton: 'परीक्षा जारी रखें',
      backToHome: 'होम पर लौटें',
    },
    attempt: {
      heading: 'परीक्षा प्रयास पृष्ठ',
      description: 'एनटीए-शैली का कंप्यूटर आधारित परीक्षा इंटरफ़ेस।',
      activeAttemptTitle: 'सक्रिय प्रयास विवरण',
      noAttemptTitle: 'कोई सक्रिय प्रयास नहीं मिला',
      noAttemptDescription:
        'प्रश्नों का उत्तर देना शुरू करने के लिए निर्देश पृष्ठ से यह परीक्षा शुरू करें।',
      goToInstructions: 'निर्देश पृष्ठ पर जाएँ',
      attemptIdLabel: 'प्रयास आईडी',
      sessionIdLabel: 'सत्र आईडी',
      startedAtLabel: 'प्रारंभ समय',
      statusLabel: 'स्थिति',
      statusInProgress: 'जारी है',
      goToResult: 'परिणाम रूट पर जाएँ',
      backToInstructions: 'निर्देशों पर वापस जाएँ',
      questionNumberPrefix: 'प्रश्न संख्या',
      marksPrefix: 'अंक',
      questionTypeMcq: 'बहुविकल्पीय प्रश्न (MCQ)',
      questionTypeNumerical: 'संख्यात्मक मान',
      subjectsLabel: 'विषय',
      candidateName: 'अतिथि अभ्यर्थी',
      paletteTitle: 'प्रश्न पैलेट',
      paletteSectionSubtitle: 'प्रश्न चुनें',
      statusShort: {
        not_visited: 'देखे नहीं गए',
        not_answered: 'अनुत्तरित',
        answered: 'उत्तरित',
        marked_for_review: 'पुनर्विचार हेतु',
        answered_and_marked: 'उत्तरित एवं पुनर्विचार हेतु',
      },
      buttons: {
        saveAndNext: 'सहेजें और आगे बढ़ें',
        markForReviewAndNext: 'पुनर्विचार और आगे बढ़ें',
        clearResponse: 'उत्तर हटाएँ',
        previous: 'पिछला',
      },
      numerical: {
        inputLabel: 'संख्यात्मक उत्तर दर्ज करें',
        placeholder: 'ऑन-स्क्रीन कीपैड का उपयोग करें',
        keypadLabel: 'ऑन-स्क्रीन संख्यात्मक कीपैड',
        backspace: 'बैकस्पेस',
        clear: 'सब साफ़ करें',
        minus: 'ऋण चिह्न',
        decimal: 'दशमलव बिंदु',
      },
      mobilePaletteToggle: 'प्रश्न पैलेट',
      timer: {
        timeLeftLabel: 'शेष समय',
        warningBanner: 'अब {minutes} मिनट से कम समय शेष है। कृपया अपने उत्तरों की समीक्षा करें।',
        criticalBanner: 'अंतिम {minutes} मिनट शेष हैं। समय समाप्त होते ही परीक्षा स्वतः जमा हो जाएगी।',
      },
      submit: {
        button: 'जमा करें',
        modalTitle: 'परीक्षा जमा करें',
        confirmQuestion: 'क्या आप वाकई परीक्षा जमा करना चाहते हैं? जमा करने के बाद आप उत्तर नहीं बदल सकेंगे।',
        cancel: 'रद्द करें',
        confirm: 'जमा करें',
      },
      integrity: {
        tabSwitchWarning: 'टैब परिवर्तन दर्ज हुआ ({count})। कृपया परीक्षा स्क्रीन पर बने रहें।',
        fullscreenExitWarning: 'फ़ुलस्क्रीन बंद हुई ({count})। वास्तविक परीक्षा अनुभव के लिए फ़ुलस्क्रीन में रहें।',
        keyboardBlockedWarning: 'परीक्षा के दौरान कीबोर्ड बंद है। कृपया केवल माउस या टचपैड का उपयोग करें।',
        contextMenuBlockedWarning: 'परीक्षा के दौरान राइट-क्लिक, कॉपी और पेस्ट बंद हैं।',
        dismiss: 'बंद करें',
      },
      translationFallbackNotice: 'इस प्रश्न का हिन्दी अनुवाद उपलब्ध नहीं है। अंग्रेज़ी में दिखाया जा रहा है।',
    },
    result: {
      heading: 'परीक्षा परिणाम और विश्लेषण',
      description: 'विस्तृत स्कोरकार्ड, विषय-वार सटीकता विश्लेषण और द्विभाषी प्रश्न-वार समाधान।',
      retakeRoute: 'निर्देश फिर से खोलें',
      submittedTitle: 'जमा करने का विवरण',
      autoSubmittedNote: 'समय समाप्त होने के कारण यह परीक्षा स्वतः जमा हो गई।',
      startedAtLabel: 'प्रारंभ समय',
      submittedAtLabel: 'जमा करने का समय',
      tabSwitchesLabel: 'टैब परिवर्तन',
      fullscreenExitsLabel: 'फ़ुलस्क्रीन से बाहर',
      noSubmissionTitle: 'कोई जमा किया गया प्रयास नहीं मिला',
      noSubmissionDescription: 'अपना स्कोरकार्ड और समाधान देखने के लिए परीक्षा पूरी करके जमा करें।',
      goToInstructions: 'निर्देश पृष्ठ पर जाएँ',
      cooldown: {
        heading: 'पेपर जमा हो गया',
        timerLabel: 'आपका परिणाम इतने समय बाद खुलेगा',
        bottomTitle: 'काउंटडाउन पूरा होने के बाद क्या होगा?',
        bottomDescription:
          '2 मिनट का काउंटडाउन पूरा होते ही आपका पूरा परिणाम—स्कोरकार्ड, विषय-वार प्रदर्शन, कमज़ोर अध्यायों का विश्लेषण और प्रत्येक प्रश्न की समीक्षा—इसी स्क्रीन पर अपने आप खुल जाएगा।',
      },
      scorecard: {
        title: 'स्कोरकार्ड',
        totalScoreLabel: 'कुल अंक',
        outOfPrefix: 'में से',
        percentageLabel: 'प्रतिशत',
        accuracyLabel: 'सटीकता',
        attemptedLabel: 'हल किए गए',
        correctLabel: 'सही',
        wrongLabel: 'गलत',
        unattemptedLabel: 'अनुत्तरित',
        positiveMarksLabel: 'सकारात्मक अंक',
        negativeMarksLabel: 'नकारात्मक अंक',
      },
      subjectTable: {
        title: 'विषय-वार प्रदर्शन',
        subject: 'विषय',
        total: 'कुल',
        attempted: 'हल किए गए',
        correct: 'सही',
        wrong: 'गलत',
        unattempted: 'अनुत्तरित',
        score: 'अंक',
        accuracy: 'सटीकता',
        totalRow: 'कुल',
      },
      review: {
        title: 'प्रश्न-वार समीक्षा',
        filterAriaLabel: 'परिणाम के आधार पर प्रश्न फ़िल्टर करें',
        filters: {
          all: 'सभी',
          correct: 'सही',
          wrong: 'गलत',
          unattempted: 'अनुत्तरित',
        },
        outcomeLabels: {
          correct: 'सही',
          wrong: 'गलत',
          unattempted: 'अनुत्तरित',
        },
        studentAnswerLabel: 'आपका उत्तर',
        correctAnswerLabel: 'सही उत्तर',
        notAnswered: 'उत्तर नहीं दिया गया',
        solutionLabel: 'हल (Solution)',
        solutionUnavailable: 'इस प्रश्न का हल उपलब्ध नहीं है।',
        solutionFallbackNotice: 'इस प्रश्न का हिन्दी हल उपलब्ध नहीं है। अंग्रेज़ी में दिखाया जा रहा है।',
        marksAwardedLabel: 'अंक',
        timeSpentLabel: 'लगा समय',
        optionPrefix: 'विकल्प',
        emptyFilterTitle: 'इस फ़िल्टर में कोई प्रश्न नहीं है',
        emptyFilterDescription: 'अन्य प्रश्नों की समीक्षा करने के लिए कोई दूसरा फ़िल्टर चुनें।',
      },
      actions: {
        retestWrong: 'गलत प्रश्नों का पुनः टेस्ट',
        downloadPdf: 'परिणाम PDF डाउनलोड करें',
        allCorrectNoRetest: 'सभी प्रश्नों के उत्तर सही हैं!',
      },
      difficultyLabels: {
        easy: 'आसान',
        medium: 'मध्यम',
        hard: 'कठिन',
      },
      mistakeTags: {
        label: 'गलती का प्रकार:',
        concept: 'कॉन्सेप्ट की गलती',
        calculation: 'गणना की गलती',
        silly: 'साधारण चूक',
        savedHint: 'सहेजा गया',
      },
      analysis: {
        sectionTitle: 'प्रदर्शन विश्लेषण',
        marksLostLabel: 'नकारात्मक अंकन में कटे अंक',
        marksLostSubtext: '{count} गलत उत्तरों के कारण कटौती',
        totalTimeLabel: 'कुल दर्ज समय',
        avgTimeLabel: 'औसत समय / प्रश्न',
        slowCountLabel: 'धीमे प्रश्न (≥{seconds}s)',
        weakAreasTitle: 'कमज़ोर क्षेत्र',
        weakAreasSubtitle: 'शीर्ष 3 अध्याय जिन्हें तुरंत दोहराने की आवश्यकता है',
        noWeakAreas: 'कोई कमज़ोर अध्याय नहीं मिला — सभी विषयों में उत्कृष्ट सटीकता।',
        suggestions: {
          revise_concepts: 'पुनः टेस्ट से पहले मुख्य सूत्र दोहराएँ और 10 मूलभूत उदाहरण हल करें।',
          reduce_negative: 'नकारात्मक अंकन रोकने के लिए अंतिम विकल्प चुनने से पहले जाँच करें।',
          attempt_more: 'इस अध्याय से समयबद्ध अभ्यास करें ताकि कम से कम कुछ प्रश्न हल हों।',
          practice_speed: 'हल किए गए चरणों की समीक्षा करें और तेज़ हल विधि का अभ्यास करें।',
        },
        charts: {
          subjectScoreTitle: 'विषय-वार अंक तुलना',
          subjectScoreSubtitle: 'प्रत्येक विषय में प्राप्त अंक बनाम अधिकतम अंक',
          timePerQuestionTitle: 'प्रति प्रश्न लगा समय (सेकंड)',
          timePerQuestionSubtitle: 'हाइलाइट बार {seconds}s सीमा से अधिक समय दर्शाते हैं',
          scoreSeries: 'प्राप्त अंक',
          maxScoreSeries: 'अधिकतम अंक',
          secondsLabel: 'सेकंड',
          thresholdLabel: '{seconds}s सीमा',
        },
        chapterTable: {
          title: 'अध्याय-वार सटीकता',
          subtitle: '{threshold}% से कम सटीकता या अनुत्तरित अध्याय कमज़ोर के रूप में चिह्नित हैं',
          chapter: 'अध्याय',
          subject: 'विषय',
          attempted: 'हल किए',
          correct: 'सही',
          wrong: 'गलत',
          accuracy: 'सटीकता',
          status: 'स्थिति',
          weakTag: 'कमज़ोर',
          strongTag: 'संतुलित',
        },
        difficultySection: {
          title: 'कठिनाई-वार प्रदर्शन',
          level: 'कठिनाई स्तर',
          total: 'कुल',
          correct: 'सही',
          wrong: 'गलत',
          unattempted: 'अनुत्तरित',
          accuracy: 'सटीकता',
          score: 'अंक',
        },
        timeSection: {
          title: 'समय विश्लेषण',
          subjectAvgTitle: 'प्रति विषय औसत समय',
          slowQuestionsTitle: 'जिन प्रश्नों में अधिक समय लगा',
          slowThresholdNote: '{seconds}s या अधिक समय वाले प्रश्न',
          noSlowQuestions: 'किसी भी प्रश्न ने {seconds}s सीमा पार नहीं की।',
          avgPerQuestion: 'औसत / प्रश्न',
          totalTime: 'कुल',
        },
      },
    },
    notFound: {
      heading: 'पृष्ठ नहीं मिला',
      description: 'आपके द्वारा अनुरोधित रूट इस एप्लिकेशन में उपलब्ध नहीं है।',
      returnHome: 'होम पर वापस जाएँ',
    },
    study: {
      countdown: {
        eyebrow: 'अगले जेईई मेन की उल्टी गिनती',
        days: 'दिन',
        hours: 'घंटे',
        minutes: 'मिनट',
        seconds: 'सेकंड',
        expired: 'परीक्षा सत्र का दिन आ गया है — शुभकामनाएँ!',
        editableNote: 'लक्ष्य तिथि src/config/exam.ts में बदली जा सकती है',
      },
      testTypes: {
        heading: 'टेस्ट प्रकार चुनें',
        subtitle: 'पूर्ण मॉक पेपर हल करें, किसी एक विषय पर ध्यान दें, या अध्याय-वार अभ्यास करें।',
        fullMock: 'पूर्ण मॉक',
        subjectWise: 'विषय-वार',
        chapterWise: 'अध्याय-वार',
        fullMockTitle: 'जेईई मेन सैंपल मॉक टेस्ट 1',
        fullMockDesc: 'भौतिक विज्ञान, रसायन विज्ञान और गणित के बहुविकल्पीय व संख्यात्मक प्रश्नों वाला द्विभाषी अभ्यास पेपर।',
        startFullMock: 'पूर्ण मॉक शुरू करें',
        startTest: 'टेस्ट शुरू करें',
        allSubjects: 'सभी विषय',
        questionCountSingle: '1 प्रश्न',
        questionsCount: '{count} प्रश्न',
        durationApprox: '~{minutes} मिनट',
        paperCountSingle: '1 पेपर उपलब्ध',
        papersCount: '{count} पेपर उपलब्ध',
        localOnlyNote: 'आपकी सभी प्रगति, उत्तर और बुकमार्क केवल इसी ब्राउज़र में सहेजे जाते हैं।',
        statusNotStarted: 'शुरू नहीं हुआ',
        statusInProgress: 'जारी है',
        statusCompleted: 'पूर्ण',
        resumePaper: 'परीक्षा जारी रखें',
        retakePaper: 'फिर से दें',
        viewResult: 'परिणाम देखें',
        bestScoreInline: 'सर्वश्रेष्ठ: {score}/{max} ({pct}%)',
      },
      quickLinks: {
        bookmarksTitle: 'बुकमार्क किए गए प्रश्न',
        bookmarksDesc: 'सहेजे गए महत्वपूर्ण प्रश्न, सूत्र और द्विभाषी हल देखें।',
        savedCount: '{count} सहेजे गए',
        historyTitle: 'टेस्ट इतिहास',
        historyDesc: 'इस डिवाइस पर अपने पिछले प्रयास, अंक और प्रगति ग्राफ देखें।',
        attemptsCount: '{count} प्रयास',
      },
      bookmarks: {
        heading: 'बुकमार्क किए गए प्रश्न',
        subtitle: 'परीक्षा या परिणाम समीक्षा के दौरान पुनरावृत्ति हेतु सहेजे गए प्रश्न।',
        remove: 'हटाएँ',
        clearAll: 'सभी हटाएँ',
        bookmarkAdd: 'बुकमार्क करें',
        bookmarkSaved: 'सहेजा गया',
        emptyTitle: 'अभी कोई प्रश्न बुकमार्क नहीं है',
        emptyDescription: 'पुनरावृत्ति के लिए किसी भी प्रश्न पर बुकमार्क बटन दबाएँ।',
        startPractice: 'मॉक टेस्ट शुरू करें',
        correctAnswer: 'सही उत्तर',
        showSolution: 'हल देखें',
        hideSolution: 'हल छिपाएँ',
      },
      history: {
        heading: 'टेस्ट इतिहास',
        subtitle: 'इस डिवाइस पर सहेजे गए सभी पूर्ण प्रयास और आपकी प्रगति का ग्राफ।',
        totalAttempts: 'पूर्ण टेस्ट',
        bestScore: 'सर्वश्रेष्ठ स्कोर %',
        avgAccuracy: 'औसत सटीकता',
        avgScore: 'औसत स्कोर %',
        progressChartTitle: 'समय के साथ प्रगति',
        progressChartSubtitle: 'पिछले प्रयासों में स्कोर प्रतिशत और सटीकता का ग्राफ',
        scorePctSeries: 'स्कोर %',
        accuracySeries: 'सटीकता %',
        attemptLabelPrefix: 'प्रयास',
        tableTitle: 'पिछले प्रयास',
        columns: {
          date: 'तिथि',
          test: 'टेस्ट',
          score: 'अंक',
          accuracy: 'सटीकता',
          outcome: 'सही / गलत / अनु.',
          action: 'रिपोर्ट',
        },
        viewResult: 'परिणाम देखें',
        retestBadge: 'पुनः टेस्ट',
        autoSubmittedBadge: 'स्वतः जमा',
        emptyTitle: 'अभी कोई पूर्ण टेस्ट नहीं है',
        emptyDescription: 'अपना स्कोर इतिहास और प्रगति ग्राफ देखने के लिए पहला मॉक टेस्ट जमा करें।',
        takeFirstTest: 'मॉक टेस्ट दें',
      },
      tools: {
        decreaseFont: 'फ़ॉन्ट छोटा करें',
        increaseFont: 'फ़ॉन्ट बड़ा करें',
      },
    },
    fullscreenGate: {
      title: 'फ़ुलस्क्रीन मोड आवश्यक है',
      description:
        'यह वेबसाइट केवल फ़ुलस्क्रीन मोड में चलती है। आगे बढ़ने के लिए नीचे क्लिक करके फ़ुलस्क्रीन चालू करें।',
      button: 'फ़ुलस्क्रीन चालू करें',
      unsupportedError:
        'इस ब्राउज़र वातावरण में फ़ुलस्क्रीन मोड समर्थित या अनुमत नहीं है।',
      failedError:
        'फ़ुलस्क्रीन मोड चालू नहीं हो सका। कृपया फ़ुलस्क्रीन अनुमति दें और फिर से क्लिक करें।',
    },
  },
};

export function getTranslations(language: Language): Translations {
  return TRANSLATIONS[language];
}

export function formatMarkingScheme(correct: number, incorrect: number): string {
  const positive = correct > 0 ? `+${correct}` : `${correct}`;
  return `${positive} / ${incorrect}`;
}

export function formatSignedMark(value: number): string {
  return value > 0 ? `+${value}` : `${value}`;
}

export function interpolate(
  template: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : `{${key}}`,
  );
}

export interface ResolvedLocalizedText {
  readonly text: string;
  readonly usedFallback: boolean;
}

export function resolveLocalizedText(
  localized: { readonly en: string; readonly hi?: string } | undefined,
  language: Language,
): ResolvedLocalizedText {
  if (!localized) {
    return { text: '', usedFallback: false };
  }
  if (language === 'hi') {
    const hiText = localized.hi?.trim();
    if (hiText) {
      return { text: localized.hi as string, usedFallback: false };
    }
    return { text: localized.en, usedFallback: true };
  }
  return { text: localized.en, usedFallback: false };
}
