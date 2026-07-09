namespace Ansej.Sidjeme.Web.Models
{
    public class PageTitleViewModel
    {
        public string Title { get; set; } = string.Empty;
        public string BackgroundImage { get; set; } = string.Empty;
        // Additional properties used by the _PageAbout partial
        public string TitleAbout { get; set; } = string.Empty;

        public string ImageAbout { get; set; } = string.Empty;

        public string LeadTextAbout { get; set; } = string.Empty;
    }
}