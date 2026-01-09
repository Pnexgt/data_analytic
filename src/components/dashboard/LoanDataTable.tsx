import { useState, useMemo } from 'react';
import { LoanRecord, apiService } from '@/services/api';
import { useQuery } from '@tanstack/react-query';
import { formatCurrency, cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Search, Filter, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ITEMS_PER_PAGE = 10;

export function LoanDataTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [selectedLoan, setSelectedLoan] = useState<LoanRecord | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['loans', currentPage, riskFilter, searchQuery],
    queryFn: () => apiService.getLoans(currentPage, ITEMS_PER_PAGE, {
      riskCategory: riskFilter === 'all' ? undefined : riskFilter,
      search: searchQuery || undefined,
    }),
    placeholderData: (prev) => prev,
  });

  const loans = data?.loans || [];
  const totalItems = data?.total || 0;
  const totalPages = data?.pages || 0;


  const riskBadgeStyles = {
    Low: 'bg-risk-low/10 text-risk-low border-risk-low/20',
    Medium: 'bg-risk-medium/10 text-risk-medium border-risk-medium/20',
    High: 'bg-risk-high/10 text-risk-high border-risk-high/20',
  };

  return (
    <div className="dashboard-section opacity-0 animate-slide-up" style={{ animationDelay: '800ms', animationFillMode: 'forwards' }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold">Loan Portfolio</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Showing {totalItems > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0}-{Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} of {totalItems} loans
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by ID, name, or purpose..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-9"
          />
        </div>
        <Select value={riskFilter} onValueChange={(value) => {
          setRiskFilter(value);
          setCurrentPage(1);
        }}>
          <SelectTrigger className="w-40">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Risk Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Risks</SelectItem>
            <SelectItem value="Low">Low Risk</SelectItem>
            <SelectItem value="Medium">Medium Risk</SelectItem>
            <SelectItem value="High">High Risk</SelectItem>
          </SelectContent>
        </Select>
        {isLoading && <Loader2 className="w-4 h-4 animate-spin text-primary" />}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border/50 bg-card/30 backdrop-blur-sm relative">
        {isLoading && !loans.length && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                <th className="px-6 py-4 text-left font-bold text-muted-foreground uppercase tracking-wider text-xs">Loan ID</th>
                <th className="px-6 py-4 text-left font-bold text-muted-foreground uppercase tracking-wider text-xs">Borrower</th>
                <th className="px-6 py-4 text-right font-bold text-muted-foreground uppercase tracking-wider text-xs">Amount</th>
                <th className="px-6 py-4 text-right font-bold text-muted-foreground uppercase tracking-wider text-xs">Income</th>
                <th className="px-6 py-4 text-right font-bold text-muted-foreground uppercase tracking-wider text-xs">Rate</th>
                <th className="px-6 py-4 text-left font-bold text-muted-foreground uppercase tracking-wider text-xs">Grade</th>
                <th className="px-6 py-4 text-left font-bold text-muted-foreground uppercase tracking-wider text-xs">Purpose</th>
                <th className="px-6 py-4 text-left font-bold text-muted-foreground uppercase tracking-wider text-xs">Risk</th>
                <th className="px-6 py-4 text-right font-bold text-muted-foreground uppercase tracking-wider text-xs">Default Prob</th>
                <th className="px-6 py-4 text-right font-bold text-muted-foreground uppercase tracking-wider text-xs">Exp. Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loans.map((loan) => (
                <tr
                  key={loan.id}
                  className="cursor-pointer hover:bg-muted/40 transition-colors"
                  onClick={() => setSelectedLoan(loan)}
                >
                  <td className="px-6 py-4 font-mono text-xs text-muted-foreground">{loan.id}</td>
                  <td className="px-6 py-4 font-medium text-foreground">{loan.borrowerName}</td>
                  <td className="px-6 py-4 text-right font-medium">{formatCurrency(loan.loanAmount)}</td>
                  <td className="px-6 py-4 text-right text-muted-foreground">{formatCurrency(loan.annualIncome)}</td>
                  <td className="px-6 py-4 text-right">{loan.interestRate}%</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-xs font-bold">
                      {loan.grade}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground capitalize">
                    {loan.purpose.replace(/_/g, ' ')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      'px-2.5 py-1 rounded-full text-xs font-semibold border',
                      riskBadgeStyles[loan.riskCategory as keyof typeof riskBadgeStyles]
                    )}>
                      {loan.riskCategory}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-xs">{(loan.defaultProbability * 100).toFixed(1)}%</td>
                  <td className="px-6 py-4 text-right font-mono text-xs text-risk-high">{formatCurrency(loan.expectedLoss)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-muted-foreground">
          Page {currentPage} of {totalPages}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const page = currentPage <= 3 ? i + 1 : currentPage + i - 2;
            if (page > totalPages || page < 1) return null;
            return (
              <Button
                key={page}
                variant={page === currentPage ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCurrentPage(page)}
                className="w-8"
              >
                {page}
              </Button>
            );
          })}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Selected Loan Detail Modal */}
      {selectedLoan && (
        <div
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedLoan(null)}
        >
          <div
            className="bg-card rounded-xl shadow-elevated max-w-lg w-full p-6 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Loan Details</h3>
              <span className={cn(
                'px-3 py-1 rounded-full text-sm font-medium border',
                riskBadgeStyles[selectedLoan.riskCategory]
              )}>
                {selectedLoan.riskCategory} Risk
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Loan ID</span>
                <p className="font-mono font-medium">{selectedLoan.id}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Borrower</span>
                <p className="font-medium">{selectedLoan.borrowerName}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Loan Amount</span>
                <p className="font-medium">{formatCurrency(selectedLoan.loanAmount)}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Annual Income</span>
                <p className="font-medium">{formatCurrency(selectedLoan.annualIncome)}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Interest Rate</span>
                <p className="font-medium">{selectedLoan.interestRate}%</p>
              </div>
              <div>
                <span className="text-muted-foreground">Term</span>
                <p className="font-medium">{selectedLoan.term} months</p>
              </div>
              <div>
                <span className="text-muted-foreground">Credit Grade</span>
                <p className="font-medium">{selectedLoan.grade}</p>
              </div>
              <div>
                <span className="text-muted-foreground">DTI Ratio</span>
                <p className="font-medium">{selectedLoan.dti}%</p>
              </div>
              <div>
                <span className="text-muted-foreground">Employment</span>
                <p className="font-medium">{selectedLoan.employmentLength} years</p>
              </div>
              <div>
                <span className="text-muted-foreground">Credit Age</span>
                <p className="font-medium">{selectedLoan.creditAge} years</p>
              </div>
              <div className="col-span-2 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-muted-foreground">Default Probability</span>
                    <p className="text-xl font-bold text-risk-high">{(selectedLoan.defaultProbability * 100).toFixed(1)}%</p>
                  </div>
                  <div className="text-right">
                    <span className="text-muted-foreground">Expected Loss</span>
                    <p className="text-xl font-bold text-risk-high">{formatCurrency(selectedLoan.expectedLoss)}</p>
                  </div>
                </div>
              </div>
            </div>

            <Button
              className="w-full mt-6"
              onClick={() => setSelectedLoan(null)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
