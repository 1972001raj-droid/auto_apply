/**
 * MV3 Background Service Worker
 *
 * Responsibilities:
 * - Listen for chrome.alarms (follow-up reminders)
 * - Create alarms when requested via chrome.runtime.onMessage
 * - Show chrome.notifications for due reminders
 *
 * Does NOT:
 * - Inject content scripts
 * - Access Naukri pages automatically
 * - Store credentials
 * - Perform any automation
 */

// ─── Alarm Listener ───────────────────────────────────────────────────────────

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name.startsWith('followup_')) {
    const parts = alarm.name.split('_');
    const label = parts.slice(2).join(' ');

    chrome.notifications.create(alarm.name, {
      type: 'basic',
      iconUrl: 'icons/icon-128.png',
      title: 'Naukri Copilot — Follow-up Reminder',
      message: label || 'Time to follow up on your job application.',
      priority: 1,
    });
  }
});

// ─── Message Listener ─────────────────────────────────────────────────────────

interface CreateAlarmMessage {
  type: 'CREATE_ALARM';
  alarmName: string;
  delayInMinutes: number;
  label: string;
}

interface ClearAlarmMessage {
  type: 'CLEAR_ALARM';
  alarmName: string;
}

type BgMessage = CreateAlarmMessage | ClearAlarmMessage;

chrome.runtime.onMessage.addListener(
  (message: BgMessage, _sender, sendResponse) => {
    if (message.type === 'CREATE_ALARM') {
      chrome.alarms.create(message.alarmName, {
        delayInMinutes: message.delayInMinutes,
      });
      sendResponse({ success: true });
    }

    if (message.type === 'CLEAR_ALARM') {
      chrome.alarms.clear(message.alarmName).then(() => {
        sendResponse({ success: true });
      });
      return true; // async response
    }
  },
);

// Keep service worker alive notification
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') {
    chrome.notifications.create('welcome', {
      type: 'basic',
      iconUrl: 'icons/icon-128.png',
      title: 'Naukri Application Copilot Installed!',
      message:
        'Click the extension icon to get started. Your data stays private and encrypted on your device.',
      priority: 1,
    });
  }
});

export {};
