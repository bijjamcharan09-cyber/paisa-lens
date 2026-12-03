import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { db } from '@/core/database/db';
import { useAppDispatch } from '@/app/hooks';
import { deleteAllTransactions } from '@/app/store';
import { apiClient, BackendMetadataResponse } from '@/services/api';
import { toast } from 'react-hot-toast';

export function Privacy() {
  const dispatch = useAppDispatch();
  const [metadata, setMetadata] = useState<BackendMetadataResponse | null>(null);
  const [checkingBackend, setCheckingBackend] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    apiClient
      .getMetadata(controller.signal)
      .then((data) => setMetadata(data))
      .catch(() => {
        if (!controller.signal.aborted) {
          setMetadata(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCheckingBackend(false);
        }
      });

    return () => controller.abort();
  }, []);

  const handleExportAllData = async () => {
    setBusyAction('export');
    try {
      const [transactions, categories, merchantMappings, settings] = await Promise.all([
        db.transactions.toArray(),
        db.categories.toArray(),
        db.merchantMappings.toArray(),
        db.getSettings(),
      ]);

      const payload = {
        exportedAt: new Date().toISOString(),
        version: metadata?.version || '1.0.0',
        transactions,
        categories,
        merchantMappings,
        settings,
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `paisa-lens-backup-${new Date().toISOString().split('T')[0] ?? 'export'}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Exported ${transactions.length} transactions`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to export data');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteAllTransactions = async () => {
    setBusyAction('delete');
    try {
      await dispatch(deleteAllTransactions()).unwrap();
      toast.success('All local transactions deleted');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete transactions');
    } finally {
      setBusyAction(null);
    }
  };

  const handleClearAiHistory = async () => {
    setBusyAction('clear-ai');
    try {
      await Promise.all([db.merchantMappings.clear(), db.models.clear()]);
      toast.success('AI learning history cleared');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to clear AI history');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <h1 className="text-2xl font-bold mb-6">Privacy Center</h1>

      <div className="grid gap-6 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Your Data Privacy</CardTitle>
            <CardDescription>
              All your financial data stays on your device. Nothing is transmitted to external servers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-3 text-sm">
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0"></span>
                No external APIs or cloud sync
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0"></span>
                No third-party analytics or tracking
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0"></span>
                Local-first processing with IndexedDB
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-3 flex-shrink-0"></span>
                Optional local JSON backup export
              </li>
            </ul>

            <div className="border-t pt-3 text-xs text-muted-foreground">
              {checkingBackend ? (
                <span>Verifying backend privacy metadata...</span>
              ) : metadata ? (
                <span>
                  Backend verified ({metadata.name} v{metadata.version}): local-first{' '}
                  {metadata.privacy.local_first ? 'enabled' : 'disabled'}, no cloud sync{' '}
                  {metadata.privacy.no_cloud_sync ? 'confirmed' : 'unconfirmed'}.
                </span>
              ) : (
                <span>Running in standalone offline mode (IndexedDB active).</span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Data Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="outline"
              className="w-full justify-start"
              disabled={busyAction !== null}
              onClick={() => void handleExportAllData()}
            >
              {busyAction === 'export' ? 'Exporting Data...' : 'Export All Data'}
            </Button>
            <Button
              variant="destructive"
              className="w-full justify-start"
              disabled={busyAction !== null}
              onClick={() => void handleDeleteAllTransactions()}
            >
              {busyAction === 'delete' ? 'Deleting Transactions...' : 'Delete All Transactions'}
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start"
              disabled={busyAction !== null}
              onClick={() => void handleClearAiHistory()}
            >
              {busyAction === 'clear-ai' ? 'Clearing AI History...' : 'Clear AI Learning History'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Warning</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-amber-600 dark:text-amber-400">
              Clearing your browser data or uninstalling this app will permanently delete all your financial
              records unless you have exported a backup first.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Privacy;
