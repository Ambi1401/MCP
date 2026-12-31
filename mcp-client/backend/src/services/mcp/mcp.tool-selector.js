const TOOL_GROUPS = [
  {
    pattern: /\b(students?|learners?)\b/i,
    read: ["list_students", "get_student"],
    create: ["create_student"],
    update: ["update_student"],
    remove: ["delete_student"],
    removePattern: /\bdelete\b/i,
  },
  {
    pattern: /\b(courses?|class(?:es)?|subjects?)\b/i,
    read: ["list_courses", "get_course"],
    create: ["create_course"],
  },
  {
    pattern:
      /\b(enrollments?|enroll|enrolled|register|registration|registered|withdraw|drop)\b|\bremove\b.{0,40}\b(student|learner)\b.{0,40}\b(course|class)\b/i,
    read: ["list_enrollments"],
    create: ["enroll_student"],
    remove: ["remove_enrollment"],
    removePattern: /\b(remove|delete|withdraw|drop|unenroll)\b/i,
  },
];

const ACTION_PATTERNS = {
  create: /\b(create|add|make)\b/i,
  update: /\b(update|edit|change|correct)\b/i,
};

const INFORMATIONAL_QUESTION =
  /^\s*(how|why|what|when|where|whether|should\s+i|can\s+i|could\s+i|would\s+i)\b/i;
const RANKING_QUESTION = /\b(most|least|top|highest|lowest|rank(?:ed|ing)?)\b/i;
const ENROLLMENT_REQUEST = /\b(enroll|register)\b/i;
const QUESTION_ABOUT_ACTION = /\b(how\s+to|steps\s+to|instructions\s+for)\b/i;
const NEGATED_ACTION =
  /\b(not|never|don't|do\s+not|without|avoid|shouldn't|should\s+not)\b(?:\W+\w+){0,4}\W*$/i;

function isNegatedAction(question, actionPattern) {
  const actionMatch = actionPattern.exec(question);
  if (!actionMatch) {
    return false;
  }

  const textBeforeAction = question.slice(0, actionMatch.index);
  return NEGATED_ACTION.test(textBeforeAction);
}

export function selectToolsForQuestion(tools, question, resourceNames = []) {
  const matchingGroups = TOOL_GROUPS.filter(({ pattern }) =>
    pattern.test(question),
  );

  if (matchingGroups.length === 0) {
    return tools;
  }

  const isInformationalQuestion =
    INFORMATIONAL_QUESTION.test(question) || QUESTION_ABOUT_ACTION.test(question);
  const isCourseEnrollmentRanking =
    RANKING_QUESTION.test(question) &&
    matchingGroups.some((group) => group.read.includes("list_courses")) &&
    matchingGroups.some((group) => group.read.includes("list_enrollments"));
  const selectedNames = new Set();

  for (const group of matchingGroups) {
    if (isInformationalQuestion) {
      if (isCourseEnrollmentRanking && group.read.includes("list_courses")) {
        selectedNames.add("list_courses");
        continue;
      }

      group.read.forEach((name) => selectedNames.add(name));
      continue;
    }

    let selectedAction = false;

    if (isCourseEnrollmentRanking && group.read.includes("list_courses")) {
      selectedNames.add("list_courses");
      selectedAction = true;
    }

    for (const [action, pattern] of Object.entries(ACTION_PATTERNS)) {
      if (
        !pattern.test(question) ||
        isNegatedAction(question, pattern) ||
        !group[action]
      ) {
        continue;
      }

      group[action].forEach((name) => selectedNames.add(name));
      selectedAction = true;
    }

    if (
      group.remove &&
      group.removePattern.test(question) &&
      !isNegatedAction(question, group.removePattern)
    ) {
      group.remove.forEach((name) => selectedNames.add(name));
      selectedAction = true;
    }

    if (
      group.create &&
      ENROLLMENT_REQUEST.test(question) &&
      !isNegatedAction(question, ENROLLMENT_REQUEST)
    ) {
      // Enrollment requests can also need student/course lookup tools.
      if (group.read.includes("list_enrollments")) {
        group.create.forEach((name) => selectedNames.add(name));
        selectedAction = true;
      }
    }

    if (!selectedAction) {
      group.read.forEach((name) => selectedNames.add(name));
    }
  }

  const replacedByResources = new Set();
  if (resourceNames.includes("students")) {
    replacedByResources.add("list_students");
    replacedByResources.add("get_student");
  }
  if (resourceNames.includes("courses")) {
    replacedByResources.add("list_courses");
    replacedByResources.add("get_course");
  }

  return tools.filter(
    (tool) =>
      selectedNames.has(tool.name) && !replacedByResources.has(tool.name),
  );
}
