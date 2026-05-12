import { useRegisterSW } from 'virtual:pwa-register/react';

export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW() {
      // no-op
    },
  });

  if (!needRefresh && !offlineReady) return null;

  return (
    <div className="update-prompt">
      {needRefresh ? (
        <>
          <span>A new build of BLKOUT Companion is available.</span>
          <button className="primary" onClick={() => updateServiceWorker(true)}>
            Reload
          </button>
          <button className="ghost" onClick={() => setNeedRefresh(false)}>
            Later
          </button>
        </>
      ) : (
        <>
          <span>Ready to use offline.</span>
          <button className="ghost" onClick={() => setOfflineReady(false)}>
            Dismiss
          </button>
        </>
      )}
    </div>
  );
}
