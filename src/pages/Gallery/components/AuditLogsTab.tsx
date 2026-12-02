import { Badge } from '../../../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import type { GalleryAuditLog } from '../../../types/gallery';

interface AuditLogsTabProps {
  logs: GalleryAuditLog[];
  isLoading: boolean;
}

export const AuditLogsTab = ({ logs, isLoading }: AuditLogsTabProps) => {
  if (isLoading) {
    return <p className="py-8 text-center text-sm text-slate-500">Loading audit logs...</p>;
  }

  if (logs.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-slate-500">
          No gallery audit events recorded yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Recent Gallery Activity</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-base">
          <thead>
            <tr className="border-b text-xs uppercase tracking-wide text-slate-500">
              <th className="py-3 pr-4">When</th>
              <th className="py-3 pr-4">Action</th>
              <th className="py-3 pr-4">Media Item</th>
              <th className="py-3 pr-4">Admin</th>
              <th className="py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap py-3 pr-4 text-sm text-slate-500">
                  {new Date(log.created_at).toLocaleString()}
                </td>
                <td className="py-3 pr-4">
                  <Badge variant="outline" className="text-xs">{log.action}</Badge>
                </td>
                <td className="py-3 pr-4 text-sm font-medium">
                  {log.gallery_items?.title ?? log.item_id}
                </td>
                <td className="py-3 pr-4 text-sm text-slate-600">
                  {log.actor_id ?? '—'}
                </td>
                <td className="max-w-xs truncate py-3 text-sm text-slate-500">
                  {JSON.stringify(log.change_details)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
};
