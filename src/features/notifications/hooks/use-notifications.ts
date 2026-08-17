import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import type { ActivityListResult } from '@/domain/activity';
import type { Notification } from '@/domain/notification';
import { NOTIFIABLE_TYPES, isNotifiable, toNotification } from '@/domain/notification';
import { useGateways } from '@/infra/di/gateways-provider';

const FEED_SIZE = 20;
const LAST_READ_STORAGE_KEY = 'parking-manager.notifications.last-read-at';

export interface NotificationCenter {
  notifications: Notification[];
  unreadCount: number;
  markAllAsRead: () => void;
}

export function useNotifications(): NotificationCenter {
  const { activity, defaultParkingLotId } = useGateways();
  const [liveNotifications, setLiveNotifications] = useState<Notification[]>([]);
  const [lastReadAt, setLastReadAt] = useState<string>(readLastReadAt);

  const seedQuery = useQuery<ActivityListResult>({
    queryKey: ['notifications', defaultParkingLotId],
    queryFn: () =>
      activity.listEvents(
        defaultParkingLotId,
        { types: [...NOTIFIABLE_TYPES] },
        { page: 1, pageSize: FEED_SIZE },
      ),
    staleTime: 30_000,
  });

  useEffect(() => {
    const unsubscribe = activity.subscribeStream(defaultParkingLotId, (event) => {
      if (!isNotifiable(event)) return;
      setLiveNotifications((previous) => [toNotification(event), ...previous].slice(0, FEED_SIZE));
    });
    return unsubscribe;
  }, [activity, defaultParkingLotId]);

  const notifications = useMemo(() => {
    const seeded = (seedQuery.data?.items ?? []).filter(isNotifiable).map(toNotification);
    return mergeByIdDescending([...liveNotifications, ...seeded]).slice(0, FEED_SIZE);
  }, [liveNotifications, seedQuery.data]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => notification.occurredAt > lastReadAt).length,
    [notifications, lastReadAt],
  );

  const markAllAsRead = useCallback(() => {
    const now = new Date().toISOString();
    setLastReadAt(now);
    persistLastReadAt(now);
  }, []);

  return { notifications, unreadCount, markAllAsRead };
}

function mergeByIdDescending(notifications: Notification[]): Notification[] {
  const byId = new Map<string, Notification>();
  for (const notification of notifications) {
    byId.set(notification.id, notification);
  }
  return Array.from(byId.values()).sort((first, second) =>
    second.occurredAt.localeCompare(first.occurredAt),
  );
}

function readLastReadAt(): string {
  return window.localStorage.getItem(LAST_READ_STORAGE_KEY) ?? new Date(0).toISOString();
}

function persistLastReadAt(value: string): void {
  window.localStorage.setItem(LAST_READ_STORAGE_KEY, value);
}
