using Ansej.Domain.Core;
using Ansej.Sidjeme.Business;
using Ansej.Sidjeme.Domain.Entities;
using Ansej.Sidjeme.Web.Models;
using Ansej.Sidjeme.Web.Views.ViewModels;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace Ansej.Sidjeme.Web.Controllers
{
    [Route("[controller]/[action]")]
    public class EJournalController : Controller
    {
        private readonly JournalBusinessService _journalBusinessService;
        private readonly IWebHostEnvironment _env;

        public EJournalController(JournalBusinessService journalBusinessService, IWebHostEnvironment env)
        {
            _journalBusinessService = journalBusinessService;
            _env = env;
        }

        public IActionResult Index()
        {
            // Get the latest non-archived journal (single item) using the paged API
            var result = _journalBusinessService.GetAllFilteredPaged(
                x => !x.IsArchived,
                "Id DESC",
                0,
                1,
                _journalBusinessService.GetDefaultLoadProperties());

            var journal = result?.Items?.FirstOrDefault();
            if (journal == null)
                return NotFound();

            if (!string.IsNullOrEmpty(journal.PdfUrl))
            {
                var filePath = Path.Combine(_env.WebRootPath, journal.PdfUrl.TrimStart('/'));
                ViewBag.FileExists = System.IO.File.Exists(filePath);
                ViewBag.FullPath = $"/{journal.PdfUrl.TrimStart('/')}";
            }
            else
            {
                ViewBag.FileExists = false;
                ViewBag.FullPath = "";
            }

            return View(journal);
        }

        [Authorize(Roles = "Admin,Article")]
        [HttpGet]
        public IActionResult Add() => View();

        [Authorize(Roles = "Admin,Article")]
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Add(JournalViewModel model)
        {
            if (!ModelState.IsValid)
                return View(model);

            // Step 1: Save with a temporary folder layout or direct safe file layout
            // To completely prevent title rename issues, let's group by a sanitized string safely
            string folderSlug = CleanFileName(model.TitleFr);
            string relativePath = $"documents/journals/{folderSlug}";

            string filePath = await SaveUploadedFileAsync(model.PdfFile, relativePath, "Journal");
            string filePathCoverImage = await SaveUploadedFileAsync(model.CoverPicture, relativePath, "CoverPic");

            var journal = new Journal
            {
                TitleAr = model.TitleAr,
                TitleFr = model.TitleFr,
                TitleEn = model.TitleEn,
                Description = model.Description,
                PublishDate = model.PublishDate,
                PdfUrl = filePath,
                CoverPicture = filePathCoverImage,
                Author = model.Author,
                CreatedAt = DateTime.Now,
                IsArchived = false
            };

            var businessResult = _journalBusinessService.Add(journal);
            return businessResult.Succeeded ? RedirectToAction(nameof(Paged)) : View(model);
        }

        [Authorize(Roles = "Admin,Article")]
        [HttpGet("{id}")]
        public IActionResult Edit(int id)
        {
            var journal = _journalBusinessService.GetById(id);
            if (journal == null)
                return NotFound();

            var model = new JournalViewModel
            {
                TitleAr = journal.TitleAr,
                TitleFr = journal.TitleFr,
                TitleEn = journal.TitleEn,
                Description = journal.Description,
                PublishDate = journal.PublishDate,
                Author = journal.Author
            };

            var baseUrl = $"{Request.Scheme}://{Request.Host}/";
            ViewBag.ExistingPdf = !string.IsNullOrEmpty(journal.PdfUrl) ? baseUrl + journal.PdfUrl.TrimStart('/') : null;
            ViewBag.ExistingCover = !string.IsNullOrEmpty(journal.CoverPicture) ? baseUrl + journal.CoverPicture.TrimStart('/') : null;

            return View(model);
        }

        [Authorize(Roles = "Admin,Article")]
        [HttpPost("{id}")]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, JournalViewModel model)
        {
            if (!ModelState.IsValid)
                return View(model);

            var journal = _journalBusinessService.GetById(id);
            if (journal == null)
                return NotFound();

            // Retain the old folder paths pattern based on the journal record's original creation parameters 
            // to prevent broken structural file maps if the user changes model.TitleFr
            string originalFolder = !string.IsNullOrEmpty(journal.PdfUrl)
                ? Path.GetDirectoryName(journal.PdfUrl).Replace("\\", "/").TrimStart('/')
                : $"documents/journals/{CleanFileName(journal.TitleFr)}";

            if (model.PdfFile != null && model.PdfFile.Length > 0)
            {
                string oldPdfPath = journal.PdfUrl;
                string newPdfPath = await SaveUploadedFileAsync(model.PdfFile, originalFolder, "Journal");
                journal.PdfUrl = newPdfPath;

                // Safely clean up file storage asset out-of-band after tracking success
                DeletePhysicalFile(oldPdfPath);
            }

            if (model.CoverPicture != null && model.CoverPicture.Length > 0)
            {
                string oldCoverPath = journal.CoverPicture;
                string newCoverPath = await SaveUploadedFileAsync(model.CoverPicture, originalFolder, "CoverPic");
                journal.CoverPicture = newCoverPath;

                DeletePhysicalFile(oldCoverPath);
            }

            journal.TitleAr = model.TitleAr;
            journal.TitleFr = model.TitleFr;
            journal.TitleEn = model.TitleEn;
            journal.Description = model.Description;
            journal.PublishDate = model.PublishDate;
            journal.Author = model.Author;

            var result = _journalBusinessService.Update(journal);
            return result.Succeeded ? RedirectToAction(nameof(Paged)) : View(model);
        }

        [Authorize(Roles = "Admin,Article")]
        [HttpGet]
        public IActionResult All() => View();

        public virtual IActionResult Paged(string search = "", int page = 1, int pageSize = 6)
        {
            page = page < 1 ? 1 : page;
            pageSize = pageSize < 1 ? 6 : pageSize;

            PagedResult<Journal> model;
            int skip = (page - 1) * pageSize;

            if (!string.IsNullOrWhiteSpace(search))
            {
                model = _journalBusinessService.GetAllFilteredPaged(
                    x => (x.TitleAr.Contains(search) || x.Description.Contains(search)) && !x.IsArchived,
                    "Id DESC", skip, pageSize, _journalBusinessService.GetDefaultLoadProperties());
            }
            else
            {
                model = _journalBusinessService.GetAllFilteredPaged(
                    x => !x.IsArchived,
                    "Id DESC", skip, pageSize, _journalBusinessService.GetDefaultLoadProperties());
            }

            ViewBag.search = search;
            return View(model);
        }

        [HttpGet("{id}")]
        public IActionResult View(int id)
        {
            var journal = _journalBusinessService.GetById(id);
            if (journal == null || journal.IsArchived)
                return NotFound();

            if (!string.IsNullOrEmpty(journal.PdfUrl))
            {
                var filePath = Path.Combine(_env.WebRootPath, journal.PdfUrl.TrimStart('/'));
                ViewBag.FileExists = System.IO.File.Exists(filePath);
                ViewBag.FullPath = $"/{journal.PdfUrl.TrimStart('/')}";
            }
            else
            {
                ViewBag.FileExists = false;
                ViewBag.FullPath = "";
            }

            return View(journal);
        }

        [HttpGet]
        public IActionResult DownloadPdf(string fileUrl)
        {
            if (string.IsNullOrEmpty(fileUrl))
                return BadRequest("Le chemin du fichier est requis.");

            // Basic directory traversal sanity check
            if (fileUrl.Contains("..") || !fileUrl.StartsWith("/documents/journals/"))
                return BadRequest("Accès non autorisé.");

            var filePath = Path.Combine(_env.WebRootPath, fileUrl.TrimStart('/'));

            if (!System.IO.File.Exists(filePath))
                return NotFound("Le fichier PDF est introuvable.");

            var fileBytes = System.IO.File.ReadAllBytes(filePath);
            return File(fileBytes, "application/pdf", Path.GetFileName(filePath));
        }

        [Authorize(Roles = "Admin,Article")]
        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult GetAllJournalsDataTable(DataTableAjaxModel model)
        {
            GetDataTableParameters(model, out string search, out string orderBy, out int startRowIndex, out int maxRows);

            var result = !string.IsNullOrEmpty(search)
                ? _journalBusinessService.GetAllFilteredPaged(x => x.TitleAr.Contains(search), orderBy, startRowIndex, maxRows, _journalBusinessService.GetDefaultLoadProperties())
                : _journalBusinessService.GetAllPaged(orderBy, startRowIndex, maxRows, _journalBusinessService.GetDefaultLoadProperties());

            return Json(new JQueryDataTableRetunedData<Journal>
            {
                draw = model.draw,
                recordsFiltered = result.TotalCount,
                recordsTotal = result.TotalCount,
                data = result.Items
            });
        }

        [Authorize(Roles = "Admin,Article")]
        [HttpPost("{id}")]
        [ValidateAntiForgeryToken]
        public IActionResult ToggleArchive(int id)
        {
            var journal = _journalBusinessService.GetById(id);
            if (journal == null)
                return NotFound();

            journal.IsArchived = !journal.IsArchived;
            var result = _journalBusinessService.Update(journal);
            return result.Succeeded ? Ok() : StatusCode(500);
        }

        #region Helpers

        private async Task<string> SaveUploadedFileAsync(IFormFile file, string relativeFolderPath, string fileBaseName)
        {
            if (file == null || file.Length == 0)
                throw new ArgumentException("Le fichier est vide.");

            relativeFolderPath = relativeFolderPath.Replace("\\", "/").TrimStart('/');
            string absoluteFolderPath = Path.Combine(_env.WebRootPath, relativeFolderPath);

            if (!Directory.Exists(absoluteFolderPath))
                Directory.CreateDirectory(absoluteFolderPath);

            string extension = Path.GetExtension(file.FileName);
            string timestamp = DateTime.Now.ToString("yyyyMMdd_HHmmss");
            string safeFileName = $"{CleanFileName(fileBaseName)}_{timestamp}{extension}";

            string fullPath = Path.Combine(absoluteFolderPath, safeFileName);

            using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            return $"/{relativeFolderPath}/{safeFileName}";
        }

        private void DeletePhysicalFile(string relativePath)
        {
            if (string.IsNullOrEmpty(relativePath)) return;
            try
            {
                string absolutePath = Path.Combine(_env.WebRootPath, relativePath.TrimStart('/'));
                if (System.IO.File.Exists(absolutePath))
                    System.IO.File.Delete(absolutePath);
            }
            catch (IOException) { /* Log warning if locked */ }
        }

        private string CleanFileName(string input)
        {
            if (string.IsNullOrEmpty(input)) return "journal_file";
            var invalidChars = Path.GetInvalidFileNameChars();
            var cleaned = new string(input.Where(ch => !invalidChars.Contains(ch)).ToArray());
            return cleaned.Replace(" ", "_");
        }

        protected static void GetDataTableParameters(DataTableAjaxModel model, out string search, out string orderBy, out int startRowIndex, out int maxRows)
        {
            maxRows = model.length;
            startRowIndex = model.start;
            orderBy = "";

            if (model.order != null && model.order.Count > 0 && model.columns != null)
            {
                string sortBy = model.columns[model.order[0].column].data;
                string sortDir = model.order[0].dir.ToLower();
                orderBy = $"{sortBy} {sortDir}";
            }

            search = model.search?.value ?? "";
        }
        #endregion
    }
}