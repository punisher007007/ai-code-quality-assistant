'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  FileText, 
  Download, 
  Plus,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';

// Mock data for compliance reports
const mockReports = [
  {
    id: 1,
    name: "PCI DSS Compliance Report - Q4 2024",
    type: "PCI",
    status: "completed",
    generatedAt: "2024-12-15T10:30:00Z",
    downloadUrl: "/api/reports/1/download",
    findings: { total: 45, critical: 2, high: 8, medium: 15, low: 20 }
  },
  {
    id: 2,
    name: "HIPAA Security Assessment - December 2024",
    type: "HIPAA",
    status: "in_progress",
    generatedAt: null,
    downloadUrl: null,
    findings: { total: 0, critical: 0, high: 0, medium: 0, low: 0 }
  },
  {
    id: 3,
    name: "Standard Security Report - Weekly",
    type: "Standard",
    status: "completed",
    generatedAt: "2024-12-20T08:15:00Z",
    downloadUrl: "/api/reports/3/download",
    findings: { total: 23, critical: 0, high: 3, medium: 8, low: 12 }
  },
  {
    id: 4,
    name: "SOC 2 Type II Readiness Assessment",
    type: "SOC2",
    status: "failed",
    generatedAt: "2024-12-18T14:22:00Z",
    downloadUrl: null,
    findings: { total: 0, critical: 0, high: 0, medium: 0, low: 0 }
  },
];

export default function ReportsPage() {
  const [reports] = useState(mockReports);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-600" />;
      case 'failed': return <AlertCircle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'PCI': return 'bg-purple-100 text-purple-800';
      case 'HIPAA': return 'bg-green-100 text-green-800';
      case 'SOC2': return 'bg-orange-100 text-orange-800';
      case 'Standard': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Compliance Reports</h1>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-4">
        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Total Reports</p>
                <p className="text-2xl font-bold text-gray-900">{reports.length}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">
                  {reports.filter(r => r.status === 'completed').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-blue-600">
                  {reports.filter(r => r.status === 'in_progress').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">Failed</p>
                <p className="text-2xl font-bold text-red-600">
                  {reports.filter(r => r.status === 'failed').length}
                </p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports Table */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Generated Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Generated</TableHead>
                <TableHead>Findings Summary</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id} className="hover:bg-gray-50">
                  <TableCell>
                    <div className="flex items-center">
                      <FileText className="h-4 w-4 mr-2 text-gray-400" />
                      <span className="font-medium">{report.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getTypeColor(report.type)}>
                      {report.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      {getStatusIcon(report.status)}
                      <Badge className={`ml-2 ${getStatusColor(report.status)}`}>
                        {report.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    {formatDate(report.generatedAt)}
                  </TableCell>
                  <TableCell>
                    {report.status === 'completed' ? (
                      <div className="flex space-x-1">
                        {report.findings.critical > 0 && (
                          <Badge className="bg-red-600 text-white text-xs">
                            {report.findings.critical}C
                          </Badge>
                        )}
                        {report.findings.high > 0 && (
                          <Badge className="bg-red-500 text-white text-xs">
                            {report.findings.high}H
                          </Badge>
                        )}
                        {report.findings.medium > 0 && (
                          <Badge className="bg-yellow-500 text-white text-xs">
                            {report.findings.medium}M
                          </Badge>
                        )}
                        {report.findings.low > 0 && (
                          <Badge className="bg-blue-500 text-white text-xs">
                            {report.findings.low}L
                          </Badge>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-500">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      {report.downloadUrl ? (
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button variant="ghost" size="sm" disabled>
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="sm">
                        View Details
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Report Types */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Available Report Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">PCI DSS Compliance</h4>
                  <Badge className="bg-purple-100 text-purple-800">PCI</Badge>
                </div>
                <p className="text-sm text-gray-600">
                  Payment Card Industry Data Security Standard compliance assessment
                </p>
              </div>
              
              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">HIPAA Security Assessment</h4>
                  <Badge className="bg-green-100 text-green-800">HIPAA</Badge>
                </div>
                <p className="text-sm text-gray-600">
                  Healthcare data protection and privacy compliance report
                </p>
              </div>
              
              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">SOC 2 Type II</h4>
                  <Badge className="bg-orange-100 text-orange-800">SOC2</Badge>
                </div>
                <p className="text-sm text-gray-600">
                  Service Organization Control 2 readiness assessment
                </p>
              </div>
              
              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">Standard Security Report</h4>
                  <Badge className="bg-blue-100 text-blue-800">Standard</Badge>
                </div>
                <p className="text-sm text-gray-600">
                  General security posture and vulnerability assessment
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Report Generation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Automated Reports</h4>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Weekly standard security reports</li>
                  <li>Monthly compliance assessments</li>
                  <li>Quarterly executive summaries</li>
                  <li>On-demand custom reports</li>
                </ul>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg">
                <h4 className="font-medium text-yellow-900 mb-2">Report Contents</h4>
                <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
                  <li>Executive summary and recommendations</li>
                  <li>Detailed findings by severity</li>
                  <li>Compliance gap analysis</li>
                  <li>Remediation timeline and priorities</li>
                  <li>Historical trend analysis</li>
                </ul>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-medium text-green-900 mb-2">Export Formats</h4>
                <ul className="text-sm text-green-800 space-y-1 list-disc list-inside">
                  <li>PDF for executive distribution</li>
                  <li>Excel for detailed analysis</li>
                  <li>JSON for API integration</li>
                  <li>SARIF for tool compatibility</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
