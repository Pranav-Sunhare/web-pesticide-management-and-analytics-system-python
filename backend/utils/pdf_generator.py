import io
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def generate_pdf_report(title, headers, data_rows, summary_notes=None):
    """
    Generates a beautifully styled PDF report and returns a BytesIO buffer.
    """
    buffer = io.BytesIO()
    
    # Establish document template
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )
    
    story = []
    styles = getSampleStyleSheet()
    
    # Custom Brand Colors
    PRIMARY_COLOR = colors.HexColor('#1E5631')    # Forest Green
    SECONDARY_COLOR = colors.HexColor('#2ECC71')  # Emerald
    TEXT_COLOR = colors.HexColor('#2C3E50')       # Dark Charcoal
    BG_LIGHT = colors.HexColor('#F8F9FA')         # Light background
    
    # Custom Typography Styles
    title_style = ParagraphStyle(
        'ReportTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=22,
        textColor=PRIMARY_COLOR,
        spaceAfter=10
    )
    
    meta_style = ParagraphStyle(
        'ReportMeta',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        textColor=TEXT_COLOR,
        spaceAfter=20
    )
    
    th_style = ParagraphStyle(
        'TableHeader',
        fontName='Helvetica-Bold',
        fontSize=10,
        textColor=colors.white,
        alignment=0
    )
    
    tb_style = ParagraphStyle(
        'TableBody',
        fontName='Helvetica',
        fontSize=9,
        textColor=TEXT_COLOR,
        alignment=0
    )
    
    summary_style = ParagraphStyle(
        'SummaryStyle',
        fontName='Helvetica-Oblique',
        fontSize=10,
        textColor=PRIMARY_COLOR,
        spaceBefore=15
    )

    # 1. Header Section
    story.append(Paragraph(title, title_style))
    
    current_time = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    meta_text = f"Generated On: {current_time}  |  Pesticide Management System  |  All Rights Reserved"
    story.append(Paragraph(meta_text, meta_style))
    story.append(Spacer(1, 10))
    
    # 2. Main Data Table
    table_data = []
    
    # Add Header Row wrapped in Paragraph
    th_row = [Paragraph(h, th_style) for h in headers]
    table_data.append(th_row)
    
    # Add Data Rows wrapped in Paragraph
    for row in data_rows:
        r_data = []
        for cell in row:
            # Convert non-string cell values
            val_str = str(cell) if cell is not None else ""
            r_data.append(Paragraph(val_str, tb_style))
        table_data.append(r_data)
        
    # Table Styling
    # Make sure we don't crash if data is empty
    col_widths = None  # ReportLab defaults will auto-calculate
    
    t = Table(table_data, colWidths=col_widths, repeatRows=1)
    
    t_style = TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), PRIMARY_COLOR),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('TOPPADDING', (0, 0), (-1, 0), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, BG_LIGHT]),
        ('TOPPADDING', (0, 1), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 6),
    ])
    t.setStyle(t_style)
    story.append(t)
    
    # 3. Summary Notes / Footer details
    if summary_notes:
        story.append(Spacer(1, 15))
        story.append(Paragraph(f"Summary Notes: {summary_notes}", summary_style))
        
    # Build Document
    doc.build(story)
    
    buffer.seek(0)
    return buffer
