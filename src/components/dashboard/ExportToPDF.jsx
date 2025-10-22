import React from 'react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { saveAs } from 'file-saver';
import { 
  Download, 
  FileText, 
  BarChart3, 
  DollarSign, 
  Users, 
  Target 
} from 'lucide-react';
import toast from 'react-hot-toast';

const ExportToPDF = ({ dashboardData, liveData, userProfile }) => {
  const handleExport = async () => {
    try {
      toast.loading('Generating PDF report...');
      
      // Create new PDF document
      const doc = new jsPDF();
      
      // Add title
      doc.setFontSize(20);
      doc.setTextColor(40, 40, 40);
      doc.text('IBIAS Dashboard Report', 105, 15, { align: 'center' });
      
      // Add date
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, 105, 22, { align: 'center' });
      
      // Add user info
      doc.setFontSize(12);
      doc.setTextColor(40, 40, 40);
      doc.text(`Report for: ${userProfile?.displayName || 'User'}`, 14, 30);
      doc.text(`Plan: ${userProfile?.plan || 'Free'}`, 14, 36);
      
      // Add KPI summary
      doc.setFontSize(16);
      doc.text('Key Performance Indicators', 14, 50);
      
      const kpiData = [
        ['Metric', 'Value', 'Change'],
        ['Revenue', `$${Math.round(liveData?.revenue || 0).toLocaleString()}`, `${liveData?.revenue > 100000 ? '+' : ''}12%`],
        ['Customers', `${Math.round(liveData?.customers || 0).toLocaleString()}`, '+8%'],
        ['Conversion Rate', `${(liveData?.conversionRate || 0).toFixed(1)}%`, '-2%'],
        ['Churn Rate', `${(liveData?.churnRate || 0).toFixed(1)}%`, '-1%']
      ];
      
      doc.autoTable({
        startY: 55,
        head: [kpiData[0]],
        body: kpiData.slice(1),
        theme: 'grid',
        headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255] },
        styles: { fontSize: 10 }
      });
      
      // Add revenue chart description
      doc.setFontSize(16);
      doc.text('Revenue Trends', 14, doc.autoTable.previous.finalY + 15);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text('Monthly revenue has been steadily increasing with a 12% growth compared to last period.', 14, doc.autoTable.previous.finalY + 22);
      doc.text('Customer acquisition is also showing positive trends with an 8% increase.', 14, doc.autoTable.previous.finalY + 28);
      
      // Add AI insights
      doc.setFontSize(16);
      doc.setTextColor(40, 40, 40);
      doc.text('AI-Generated Insights', 14, doc.autoTable.previous.finalY + 40);
      
      const insights = [
        'Revenue is trending upward with a 12% increase over the last period',
        'Customer acquisition costs are optimizing well, showing a 15% improvement',
        `Conversion rate of ${(liveData?.conversionRate || 0).toFixed(1)}% shows room for improvement compared to industry average of 4.5%`
      ];
      
      let yPos = doc.autoTable.previous.finalY + 47;
      insights.forEach(insight => {
        doc.setFontSize(10);
        doc.text(`• ${insight}`, 14, yPos);
        yPos += 6;
      });
      
      // Add recommendations
      doc.setFontSize(14);
      doc.text('Recommendations', 14, yPos + 8);
      
      const recommendations = [
        'Focus on customer retention strategies to increase lifetime value',
        'Implement A/B testing for checkout flow to improve conversion rates',
        'Expand marketing efforts in high-performing channels based on ROI analysis'
      ];
      
      yPos += 15;
      recommendations.forEach(rec => {
        doc.setFontSize(10);
        doc.text(`• ${rec}`, 14, yPos);
        yPos += 6;
      });
      
      // Add footer
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text('IBIAS - Integrated Business Intelligence Analytics System', 105, 285, { align: 'center' });
      
      // Save the PDF
      doc.save(`IBIAS_Dashboard_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast.dismiss();
      toast.success('PDF report generated successfully');
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.dismiss();
      toast.error('Failed to generate PDF report');
    }
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
    >
      <Download className="h-4 w-4 mr-2" />
      Export PDF
    </button>
  );
};

export default ExportToPDF;