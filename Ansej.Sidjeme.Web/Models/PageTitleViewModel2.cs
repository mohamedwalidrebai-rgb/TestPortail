// Models/PageTitleViewModel2.cs
using System.Collections.Generic;

namespace Ansej.Sidjeme.Web.Models
{
    public class PageTitleViewModel2
    {
        public string ImageSrc { get; set; } = string.Empty;
        public string BadgeText { get; set; } = string.Empty;
        public string EyebrowText { get; set; } = string.Empty;
        public string Subtitle { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string LeadText { get; set; } = string.Empty;
        public string Icon { get; set; } = string.Empty; // Added to match usage in views
        // Use the existing PillItem type so views and other models remain compatible
        public List<PillItem> Pills { get; set; } = new List<PillItem>();
    }

}
