import { supportedLanguages } from '../data/languages';

const COMPLETED_STATUSES = new Set(['approved']);

export function deriveLanguageStats(translations = [], projects = []) {
  const activeProjects = projects.filter((project) => project.status !== 'completed');
  const codes = new Set(supportedLanguages.map((language) => language.code));

  activeProjects.forEach((project) => {
    (project.targetLanguages ?? []).forEach((code) => codes.add(code));
  });
  translations.forEach((record) => {
    if (record.languageCode) codes.add(record.languageCode);
  });

  return [...codes]
    .map((code) => {
      const language = supportedLanguages.find((item) => item.code === code);
      const rows = translations.filter((record) => record.languageCode === code);
      const projectIds = new Set(
        activeProjects
          .filter((project) => (project.targetLanguages ?? []).includes(code))
          .map((project) => project.id)
          .filter(Boolean)
      );

      rows.forEach((record) => {
        if (record.projectId) projectIds.add(record.projectId);
      });

      return {
        code,
        name: language?.name ?? code.toUpperCase(),
        nativeName: language?.nativeName ?? code.toUpperCase(),
        activeProjects: projectIds.size,
        translationTasks: rows.length,
        completedTasks: rows.filter((record) => COMPLETED_STATUSES.has(record.status)).length,
        translatorIds: [...new Set(rows.map((record) => record.translatorId).filter(Boolean))],
        status: projectIds.size > 0 || rows.length > 0 ? 'active' : 'paused',
      };
    })
    .filter((row) => row.activeProjects > 0 || row.translationTasks > 0)
    .sort((a, b) => b.activeProjects - a.activeProjects || b.translationTasks - a.translationTasks);
}
