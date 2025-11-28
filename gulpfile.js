import gulp from 'gulp';
import babel from 'gulp-babel';
import cleanCSS from 'gulp-clean-css';
import postcss from 'gulp-postcss';
import autoprefixer from 'autoprefixer';
import uglifyES from 'gulp-uglify-es';
import del from 'del';
import browserSync from 'browser-sync';
import sourcemaps from 'gulp-sourcemaps';
import rev from 'gulp-rev';
import revRewrite from 'gulp-rev-rewrite';
import revDel from 'gulp-rev-delete-original';
import gulpif from 'gulp-if';
import notify from 'gulp-notify';
import imagemin from 'gulp-imagemin';
import { readFileSync } from 'fs';
import concat from 'gulp-concat';
import htmlmin from 'gulp-htmlmin';
import rsync from 'gulp-rsync';
import fileInclude from 'gulp-file-include';
import dartSass from 'sass';
import gulpSass from 'gulp-sass';

const sass = gulpSass(dartSass);

browserSync.create();
const { src, dest, series, watch, parallel } = gulp;
const uglify = uglifyES.default;

let isProd = false;

const toProd = (done) => {
	isProd = true;
	done();
};
const clean = () => {
	return del(['public/*']);
};
const cachePublic = () => {
	return src('public/**/*.{css,js,svg,png,jpg,jpeg,woff2}', {
		base: 'public',
	})
		.pipe(rev())
		.pipe(revDel())
		.pipe(dest('public'))
		.pipe(rev.manifest('rev.json'))
		.pipe(dest('public'));
};
const rewrite = () => {
	const manifest = readFileSync('public/rev.json');
	src('public/css/*.css')
		.pipe(
			revRewrite({
				manifest,
			}),
		)
		.pipe(dest('public/css'));
	return src('public/**/*.html')
		.pipe(
			revRewrite({
				manifest,
			}),
		)
		.pipe(dest('public'));
};
const resources = () => {
	return src('./resources/**').pipe(dest('./public'));
};
const images = () => {
	return src(['./img/**/*']).pipe(gulpif(isProd, imagemin())).pipe(dest('./public/img'));
};

const deployBuild = () => {
	return src('public/').pipe(
		rsync({
			root: 'public/',
			hostname: 'username@yousite.com',
			destination: 'yousite/public_html/',
			clean: true,
			recursive: true,
			archive: true,
			silent: false,
			compress: true,
		}),
	);
};

const html = () => {
	return src(['./*.html'])
		.pipe(fileInclude({ prefix: '@', basepath: '@file' }))
		.pipe(
			gulpif(
				isProd,
				htmlmin({
					collapseWhitespace: true,
				}),
			),
		)
		.pipe(dest('./public'))
		.pipe(browserSync.stream());
};

const styles = () => {
	const plugins = [autoprefixer()];
	return src('./scss/**/*.scss')
		.pipe(gulpif(!isProd, sourcemaps.init()))
		.pipe(sass().on('error', notify.onError()))
		.pipe(postcss(plugins))
		.pipe(gulpif(isProd, cleanCSS({ level: 2 })))
		.pipe(gulpif(!isProd, sourcemaps.write('.')))
		.pipe(dest('./public/css/'))
		.pipe(browserSync.stream());
};

const scripts = () => {
	src('./js/vendor/**.js')
		.pipe(concat('vendor.js'))
		.pipe(gulpif(isProd, uglify().on('error', notify.onError())))
		.pipe(dest('./public/js/'));
	src('./js/*.js')
		.pipe(gulpif(isProd, uglify().on('error', notify.onError())))
		.pipe(dest('./public/js/'));
	return src('./js/main.js')
		.pipe(gulpif(!isProd, sourcemaps.init()))
		.pipe(
			babel({
				presets: ['@babel/env'],
			}),
		)
		.pipe(concat('main.js'))
		.pipe(gulpif(isProd, uglify().on('error', notify.onError())))
		.pipe(gulpif(!isProd, sourcemaps.write('.')))
		.pipe(dest('./public/js'))
		.pipe(browserSync.stream());
};

const watchFiles = () => {
	browserSync.init({
		server: {
			baseDir: './public',
		},
	});
	watch('./scss/**/*.scss', styles);
	watch('./partials/*.html', html);
	watch('./*.html', html);
	watch('./js/**/*.js', scripts);
	watch('./resources/**', resources);
	watch('./img/**/*.{jpg,jpeg,png,svg}', images);
};

export default series(clean, parallel(html, scripts, styles, resources, images), watchFiles);

export const build = series(parallel(toProd, clean), parallel(html, scripts, styles, resources, images));

export const deploy = series(deployBuild);
export const cache = series(cachePublic, rewrite);
