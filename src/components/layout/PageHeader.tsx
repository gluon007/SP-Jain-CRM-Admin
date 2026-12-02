import { getNavGroupForPage, PAGE_ICONS } from '../../data/navigation';
import type { ApplicationRecord, PageId } from '../../types/crm';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';

interface PageHeaderProps {
  page: PageId;
  activeRecord: ApplicationRecord;
  onExportApplications: () => void;
  onNewApplication: () => void;
}

export function PageHeader({
  page,
  activeRecord,
  onExportApplications,
  onNewApplication,
}: PageHeaderProps) {
  const group = getNavGroupForPage(page);

  return (
    <>
      <div className="breadcrumb">
        <span className="breadcrumb-group">{group}</span>
        <span>/</span>
        <span className="breadcrumb-current">{page}</span>
        {page === 'Application Details' && (
          <>
            <span>/</span>
            <span className="breadcrumb-meta">{activeRecord.userId}</span>
          </>
        )}
      </div>

      <div className="page-heading">
        <div className="title-row">
          <span className="page-title-icon">
            <Icon name={PAGE_ICONS[page]} size={20} />
          </span>
          <h1>{page === 'Dashboard' ? 'Admissions overview' : page}</h1>
          {page === 'Dashboard' && <span className="live-dot">2025 intake</span>}
        </div>

        <div className="actions">
          {page === 'Dashboard' && (
            <>
              <span className="date-range">
                <Icon name="calendar" size={14} /> 1 Jun – 30 Jun 2025
              </span>
              <Button onClick={onExportApplications}>
                <Icon name="export" size={15} /> Export report
              </Button>
            </>
          )}
          {page === 'Registration Details' && (
            <>
              <Button onClick={onExportApplications}>
                <Icon name="export" size={15} /> Export Records in Excel
              </Button>
              <Button primary onClick={onNewApplication}>
                <Icon name="plus" size={15} /> New application
              </Button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
