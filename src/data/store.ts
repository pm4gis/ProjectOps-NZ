import { AppData } from '../types';
import { initialData } from './seed';

const STORAGE_KEY = 'projectops_data';

export const getAppData = (): AppData => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    try {
      const parsed = JSON.parse(data);
      // Ensure all fields are present for backward compatibility
      return {
        ...initialData,
        ...parsed,
        projects: parsed.projects || initialData.projects,
        workItems: parsed.workItems || initialData.workItems,
        resources: parsed.resources || initialData.resources,
        raidItems: parsed.raidItems || initialData.raidItems,
        intakeItems: parsed.intakeItems || initialData.intakeItems,
        programmes: parsed.programmes || initialData.programmes,
        portfolios: parsed.portfolios || initialData.portfolios,
        sprints: parsed.sprints || initialData.sprints || [],
        comments: parsed.comments || initialData.comments || [],
        changeRequests: parsed.changeRequests || initialData.changeRequests || [],
        settings: parsed.settings || initialData.settings
      };
    } catch (e) {
      console.error('Failed to parse local storage data', e);
    }
  }
  // Seed initial data if none exists
  saveAppData(initialData);
  return initialData;
};

export const saveAppData = (data: AppData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const resetAppData = () => {
  saveAppData(initialData);
  window.location.reload();
};
