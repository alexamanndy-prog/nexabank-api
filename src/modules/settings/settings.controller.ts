import {
  Controller, Get, Put, Post, Delete,
  Body, Param, UseGuards, UseInterceptors,
  UploadedFile, BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard }   from '../../common/guards/jwt-auth/jwt-auth.guard';
import { AdminGuard }     from '../admin/guards/admin.guard';
import { CurrentUser }    from '../../common/decorators/current-user/current-user.decorator';
import { SettingsService } from './settings.service';
import {
  UpdateBrandingDto,
  UpdatePageDto,
  CreateCustomPageDto,
  FooterSectionDto,
  AdminChangePasswordDto,
} from './dto/settings.dto';

// Shared multer options for logo / favicon uploads (images only, max 5MB)
const imageUpload = FileInterceptor('file', {
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new BadRequestException('Only image files are allowed'), false);
    }
    cb(null, true);
  },
});

@Controller('admin/settings')
@UseGuards(JwtAuthGuard, AdminGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  /* ── GET full config ─────────────────────────────────────── */
  @Get()
  getConfig() {
    return this.settingsService.getConfig();
  }

  /* ── Branding ────────────────────────────────────────────── */
  @Put('branding')
  updateBranding(@Body() dto: UpdateBrandingDto) {
    return this.settingsService.updateBranding(dto);
  }

  /* ── Logo upload ─────────────────────────────────────────── */
  @Post('branding/logo')
  @UseInterceptors(imageUpload)
  uploadLogo(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Image file is required');
    return this.settingsService.uploadLogo(file);
  }

  /* ── Favicon upload ──────────────────────────────────────── */
  @Post('branding/favicon')
  @UseInterceptors(imageUpload)
  uploadFavicon(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Image file is required');
    return this.settingsService.uploadFavicon(file);
  }

  /* ── Page visibility (single) ────────────────────────────── */
  @Put('pages')
  updatePage(@Body() dto: UpdatePageDto) {
    return this.settingsService.updatePage(dto);
  }

  /* ── Pages bulk (all at once — for reorder drag) ─────────── */
  @Put('pages/bulk')
  bulkUpdatePages(@Body() body: { pages: UpdatePageDto[] }) {
    return this.settingsService.bulkUpdatePages(body.pages);
  }

  /* ── Create custom page ──────────────────────────────────── */
  @Post('pages/custom')
  createCustomPage(@Body() dto: CreateCustomPageDto) {
    return this.settingsService.createCustomPage(dto);
  }

  /* ── Delete custom page ──────────────────────────────────── */
  @Delete('pages/custom/:key')
  deleteCustomPage(@Param('key') key: string) {
    return this.settingsService.deleteCustomPage(key);
  }

  /* ── Admin change password ───────────────────────────────── */
  @Put('change-password')
  changePassword(
    @CurrentUser() admin: any,
    @Body() dto: AdminChangePasswordDto,
  ) {
    return this.settingsService.adminChangePassword(admin._id.toString(), dto);
  }
}

@Controller('site-config')
export class PublicSiteConfigController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  getPublicConfig() {
    return this.settingsService.getConfig();
  }
}