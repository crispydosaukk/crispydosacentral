/**
 * Cloud Functions for cutoff reminder notifications.
 */

const admin = require('firebase-admin');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { logger } = require('firebase-functions');

admin.initializeApp();

/**
 * Helper: compute reminder times for today based on cutoff config.
 */
function computeReminderTimes(config) {
  const { DateTime } = require('luxon');
  const {
    cutoffTime = '22:00',
    timezone = 'Europe/London',
    startOffsetMinutes = 60,
    endOffsetMinutes = 0,
    frequencyMinutes = 15,
  } = config;

  const [h, m] = String(cutoffTime || '22:00').split(':').map(Number);
  if (isNaN(h) || isNaN(m)) {
    logger.warn('Invalid cutoffTime in config:', cutoffTime);
    return [];
  }

  const start = Number(startOffsetMinutes);
  const end = Number(endOffsetMinutes);
  const freq = Number(frequencyMinutes);

  if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(freq) || freq <= 0) {
    logger.warn('Invalid offsets/frequency in config:', {
      startOffsetMinutes,
      endOffsetMinutes,
      frequencyMinutes,
    });
    return [];
  }

  const tz = timezone || 'Europe/London';
  const cutoff = DateTime.now().setZone(tz).set({ hour: h, minute: m, second: 0, millisecond: 0 });

  const times = [];
  for (let offset = start; offset >= end; offset -= freq) {
    const t = cutoff.minus({ minutes: offset }).toJSDate();
    times.push(t);
  }
  return times;
}

/**
 * Scheduled function: runs every 1 minute in Europe/London time,
 * reads cutoffNotifications/globalConfig, and sends a topic notification
 * to /topics/cutoffReminders when current time matches one of the reminder slots.
 *
 * Admin can change:
 *  - startOffsetMinutes
 *  - endOffsetMinutes
 *  - frequencyMinutes
 *  - cutoffTime
 *  - title/body/imageUrl/isActive
 * without redeploying this function.
 */
exports.cutoffReminderScheduler = onSchedule(
  {
    schedule: 'every 5 minutes',   // ✅ base interval; no need to change when admin edits frequency
    timeZone: 'Europe/London',
  },
  async () => {
    const db = admin.firestore();

    const configSnap = await db
      .collection('cutoffNotifications')
      .doc('globalConfig')
      .get();

    if (!configSnap.exists) {
      logger.info('cutoffNotifications/globalConfig not found. Skipping.');
      return;
    }

    const cfg = configSnap.data() || {};

    if (!cfg.isActive) {
      logger.info('Cutoff reminders disabled (isActive is false). Skipping.');
      return;
    }

    const times = computeReminderTimes(cfg);
    if (!times.length) {
      logger.info('No valid reminder times from config. Skipping.');
      return;
    }

    const now = new Date();
    const windowMs = 2.5 * 60 * 1000 // 1-minute window (since we run every minute)

    const shouldSend = times.some((t) => {
      const diff = Math.abs(now.getTime() - t.getTime());
      return diff <= windowMs;
    });

    if (!shouldSend) {
      logger.debug('No reminder due at this time.');
      return;
    }

    const title = cfg.title || 'Order before cutoff';
    const body = cfg.body || 'Please place your order before cutoff time.';
    const imageUrl = cfg.imageUrl || undefined;
    const cutoffTime = cfg.cutoffTime || '22:00';

    const message = {
      topic: 'cutoffReminders',

      // Required for Android & foreground
      notification: {
        title,
        body,
      },

      // 🔥 THIS IS WHAT FIXES iOS (without background-fetch)
      apns: {
        headers: {
          'apns-priority': '10',        // REQUIRED
          'apns-push-type': 'alert',    // REQUIRED (iOS 13+)
        },
        payload: {
          aps: {
            alert: {
              title,
              body,
            },
            sound: 'default',
            badge: 1,
          },
        },
        fcm_options: {
          image: imageUrl,
        },
      },

      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          imageUrl,
        },
      },

      data: {
        type: 'CUTOFF_REMINDER',
        cutoffTime,
      },
    };


    try {
      const res = await admin.messaging().send(message);
      logger.info('Sent cutoff reminder notification:', res);
    } catch (err) {
      logger.error('Error sending cutoff reminder notification:', err);
    }
  }
);
