import { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { Label } from '@/components/ui/Label';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { updateSettings } from '@/app/store';
import { db } from '@/core/database/db';
import { apiClient, BackendMetadataResponse, HealthResponse } from '@/services/api';
import { Settings as SettingsType } from '@/types';
import { toast } from 'react-hot-toast';

export function Settings() {
  const dispatch = useAppDispatch();
  const settings = useAppSelector((state) => state.settings);

  const [backendState, setBackendState] = useState<{
    loading: boolean;
    health: HealthResponse | null;
    metadata: BackendMetadataResponse | null;
    error: string | null;
  }>({
    loading: true,
    health: null,
    metadata: null,
    error: null,
  });

  const checkBackend = useCallback(async (signal?: AbortSignal) => {
    setBackendState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const [health, metadata] = await Promise.all([
        apiClient.getHealth(signal),
        apiClient.getMetadata(signal),
      ]);
      setBackendState({ loading: false, health, metadata, error: null });
    } catch (error) {
      if (signal?.aborted) return;
      setBackendState({
        loading: false,
        health: null,
        metadata: null,
        error:
          error instanceof Error
            ? error.message
            : 'Unable to reach backend API',
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void checkBackend(controller.signal);
    return () => controller.abort();
  }, [checkBackend]);

  const persistSettings = async (patch: Partial<SettingsType>) => {
    const current = settings.theme ? settings : await db.getSettings();
    const next: SettingsType = { ...current, ...patch };
    await dispatch(updateSettings(next)).unwrap();
  };

  const isDarkMode = settings.theme === 'dark';
  const aiEnabled = settings.aiEnabled ?? true;
  const webgpuEnabled = settings.webgpuEnabled ?? true;
  const notificationsEnabled = settings.notifications ?? true;

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Customize the look and feel of PaisaLens</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="theme-toggle" className="flex flex-col gap-1">
                <span>Dark Mode</span>
                <span className="text-xs text-muted-foreground">
                  Switch to dark theme
                </span>
              </Label>
              <Switch
                id="theme-toggle"
                checked={isDarkMode}
                onCheckedChange={(checked) => {
                  void persistSettings({ theme: checked ? 'dark' : 'light' }).catch(() =>
                    toast.error('Failed to update theme setting')
                  );
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Features</CardTitle>
            <CardDescription>Configure on-device AI categorization</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="ai-toggle" className="flex flex-col gap-1">
                <span>Enable AI Categorization</span>
                <span className="text-xs text-muted-foreground">
                  Use on-device models for smart categorization
                </span>
              </Label>
              <Switch
                id="ai-toggle"
                checked={aiEnabled}
                onCheckedChange={(checked) => {
                  void persistSettings({ aiEnabled: checked }).catch(() =>
                    toast.error('Failed to update AI setting')
                  );
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="webgpu-toggle" className="flex flex-col gap-1">
                <span>WebGPU Acceleration</span>
                <span className="text-xs text-muted-foreground">
                  Use GPU for faster AI inference
                </span>
              </Label>
              <Switch
                id="webgpu-toggle"
                checked={webgpuEnabled}
                onCheckedChange={(checked) => {
                  void persistSettings({ webgpuEnabled: checked }).catch(() =>
                    toast.error('Failed to update WebGPU setting')
                  );
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notification Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="notifications" className="flex flex-col gap-1">
                <span>Enable Notifications</span>
              </Label>
              <Switch
                id="notifications"
                checked={notificationsEnabled}
                onCheckedChange={(checked) => {
                  void persistSettings({ notifications: checked }).catch(() =>
                    toast.error('Failed to update notification setting')
                  );
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Version Information &amp; Backend Status</CardTitle>
            <CardDescription>
              Local-first PWA with optional Flask service health and metadata checks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">
                PaisaLens v{backendState.metadata?.version || '1.0.0'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {backendState.metadata?.description || 'Built with privacy-first architecture'}
              </p>
            </div>

            <div className="border-t pt-3 flex items-center justify-between gap-4">
              <div className="text-xs">
                {backendState.loading ? (
                  <p className="text-muted-foreground">Checking backend status...</p>
                ) : backendState.health ? (
                  <p className="text-green-600 dark:text-green-400">
                    Connected to {backendState.health.service} ({backendState.health.status}, v
                    {backendState.health.version})
                  </p>
                ) : (
                  <p className="text-amber-600 dark:text-amber-400">
                    Offline / Local-only mode ({backendState.error})
                  </p>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void checkBackend()}
                disabled={backendState.loading}
              >
                {backendState.loading ? 'Checking...' : 'Check Status'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Settings;
