import { useState, useEffect } from "react";
import { Medicine, MedicineIntake } from "@/types/medicine";
import { storageService } from "@/services/storageService";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  History as HistoryIcon, 
  CheckCircle, 
  XCircle, 
  Clock,
  Filter,
  Download,
  Search
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function History() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [intakes, setIntakes] = useState<MedicineIntake[]>([]);
  const [filteredIntakes, setFilteredIntakes] = useState<MedicineIntake[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterIntakes();
  }, [intakes, searchTerm, statusFilter, dateFilter]);

  const loadData = () => {
    const loadedMedicines = storageService.getMedicines();
    const loadedIntakes = storageService.getIntakes();
    
    setMedicines(loadedMedicines);
    setIntakes(loadedIntakes.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  };

  const filterIntakes = () => {
    let filtered = [...intakes];

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(intake => {
        const medicine = medicines.find(m => m.id === intake.medicineId);
        return medicine?.name.toLowerCase().includes(term);
      });
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter(intake => intake.status === statusFilter);
    }

    // Filter by date
    if (dateFilter !== "all") {
      const now = new Date();
      const filterDate = new Date();
      
      switch (dateFilter) {
        case "today":
          filterDate.setHours(0, 0, 0, 0);
          filtered = filtered.filter(intake => 
            new Date(intake.date) >= filterDate
          );
          break;
        case "week":
          filterDate.setDate(filterDate.getDate() - 7);
          filtered = filtered.filter(intake => 
            new Date(intake.date) >= filterDate
          );
          break;
        case "month":
          filterDate.setMonth(filterDate.getMonth() - 1);
          filtered = filtered.filter(intake => 
            new Date(intake.date) >= filterDate
          );
          break;
      }
    }

    setFilteredIntakes(filtered);
  };

  const getMedicineName = (medicineId: string) => {
    const medicine = medicines.find(m => m.id === medicineId);
    return medicine?.name || "Unknown Medicine";
  };

  const getMedicineDosage = (medicineId: string) => {
    const medicine = medicines.find(m => m.id === medicineId);
    return medicine?.dosage || "";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'taken':
        return <CheckCircle className="w-4 h-4 text-accent" />;
      case 'missed':
        return <XCircle className="w-4 h-4 text-destructive" />;
      case 'skipped':
        return <XCircle className="w-4 h-4 text-muted-foreground" />;
      default:
        return <Clock className="w-4 h-4 text-warning" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'taken':
        return <Badge className="bg-accent text-accent-foreground">Taken</Badge>;
      case 'missed':
        return <Badge variant="destructive">Missed</Badge>;
      case 'skipped':
        return <Badge variant="secondary">Skipped</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const getComplianceStats = () => {
    const totalIntakes = intakes.length;
    const takenCount = intakes.filter(i => i.status === 'taken').length;
    const missedCount = intakes.filter(i => i.status === 'missed').length;
    const skippedCount = intakes.filter(i => i.status === 'skipped').length;
    
    const complianceRate = totalIntakes > 0 ? (takenCount / totalIntakes) * 100 : 0;
    
    return {
      total: totalIntakes,
      taken: takenCount,
      missed: missedCount,
      skipped: skippedCount,
      compliance: complianceRate
    };
  };

  const exportHistory = () => {
    const data = filteredIntakes.map(intake => ({
      date: intake.date,
      medicine: getMedicineName(intake.medicineId),
      dosage: getMedicineDosage(intake.medicineId),
      scheduledTime: intake.scheduledTime,
      actualTime: intake.actualTime || '',
      status: intake.status,
      notes: intake.notes || ''
    }));

    const csv = [
      ['Date', 'Medicine', 'Dosage', 'Scheduled Time', 'Actual Time', 'Status', 'Notes'],
      ...data.map(row => [
        row.date,
        row.medicine,
        row.dosage,
        row.scheduledTime,
        row.actualTime,
        row.status,
        row.notes
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medicine-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = getComplianceStats();

  return (
    <div className="container max-w-4xl mx-auto p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <HistoryIcon className="w-6 h-6 text-primary" />
          Medicine History
        </h1>
        <Button
          variant="outline"
          onClick={exportHistory}
          disabled={filteredIntakes.length === 0}
        >
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Compliance Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            <p className="text-sm text-muted-foreground">Total Records</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-accent">{stats.taken}</p>
            <p className="text-sm text-muted-foreground">Taken</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-destructive">{stats.missed}</p>
            <p className="text-sm text-muted-foreground">Missed</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{stats.compliance.toFixed(1)}%</p>
            <p className="text-sm text-muted-foreground">Compliance</p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filters</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
            <Input
              placeholder="Search medicines..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="taken">Taken</SelectItem>
              <SelectItem value="missed">Missed</SelectItem>
              <SelectItem value="skipped">Skipped</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">Last 7 Days</SelectItem>
              <SelectItem value="month">Last 30 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* History List */}
      <Card className="p-4">
        <h2 className="text-lg font-semibold mb-4">
          Records ({filteredIntakes.length})
        </h2>
        
        {filteredIntakes.length === 0 ? (
          <div className="text-center py-8">
            <HistoryIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              {intakes.length === 0 
                ? "No medicine records yet" 
                : "No records match your filters"
              }
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredIntakes.map(intake => (
              <div
                key={intake.id}
                className={cn(
                  "flex items-center justify-between p-4 rounded-lg border",
                  intake.status === 'taken' && "bg-accent/5 border-accent/20",
                  intake.status === 'missed' && "bg-destructive/5 border-destructive/20",
                  intake.status === 'skipped' && "bg-muted/30 border-border",
                  intake.status === 'pending' && "bg-warning/5 border-warning/20"
                )}
              >
                <div className="flex items-start gap-3 flex-1">
                  {getStatusIcon(intake.status)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-foreground">
                        {getMedicineName(intake.medicineId)}
                      </h3>
                      {getStatusBadge(intake.status)}
                    </div>
                    
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>
                        {getMedicineDosage(intake.medicineId)} • 
                        Scheduled: {intake.scheduledTime}
                        {intake.actualTime && ` • Taken: ${intake.actualTime}`}
                      </p>
                      <p>
                        {new Date(intake.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      {intake.notes && (
                        <p className="text-xs italic">
                          Note: {intake.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="text-right text-xs text-muted-foreground">
                  {new Date(intake.createdAt).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}