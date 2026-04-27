const screenshotModule = require('screenshot-desktop');
const Jimp = require('jimp');
const robot = require("robotjs");

const screenshot = screenshotModule.default || screenshotModule;

const Tolerance = 100; // Adjust this value as needed
const allMatches = [];

async function findJoinGameButton() {

	const buffer = await screenshot({ format: 'png' });
	const screenImage = await Jimp.read(buffer);


	const targetImage = await Jimp.read('images/join_game_button.jpg');

	const screenWidth = screenImage.bitmap.width;
	const screenHeight = screenImage.bitmap.height;
	const targetWidth = targetImage.bitmap.width;
	const targetHeight = targetImage.bitmap.height;

	console.log(`Screen size: ${screenWidth}x${screenHeight}`);
	console.log(`Target size: ${targetWidth}x${targetHeight}`);

	const timeStart = Date.now();

	// Loop through the screen
	for (let screenX = 0; screenX <= screenWidth - targetWidth; screenX++) {
		for (let screenY = 0; screenY <= screenHeight - targetHeight; screenY++) {

			let match = true;

			// Loop through the target image
			for (let targetX = 0; targetX < targetWidth; targetX++) {
				for (let targetY = 0; targetY < targetHeight; targetY++) {

					const screenPixel = Jimp.intToRGBA(screenImage.getPixelColor(screenX + targetX, screenY + targetY));
					const targetPixel = Jimp.intToRGBA(targetImage.getPixelColor(targetX, targetY));

					const screenRed = screenPixel.r;
					const screenGreen = screenPixel.g;
					const screenBlue = screenPixel.b;

					const targetRed = targetPixel.r;
					const targetGreen = targetPixel.g;
					const targetBlue = targetPixel.b;

					const diff = Math.abs(screenRed - targetRed) + Math.abs(screenGreen - targetGreen) + Math.abs(screenBlue - targetBlue);

					//   console.log(` Pixel: (${screenX + targetX}, ${screenY + targetY}) Color difference: ${diff}`);

					if (diff > Tolerance) {
						match = false;
						break;
					}
				}
				if (!match) {
					break;
				}
			}

			if (match) {
				console.log(`Found "Join Game" button at: (${screenX}, ${screenY})`);
				console.log(`Time taken: ${((Date.now() - timeStart) / 1000).toFixed(2)} s`);
				return {
					x: screenX,
					y: screenY,
					width: targetWidth,
					height: targetHeight
				}; // Stop after finding the first match
			}
			// afficher un pourcentage de progression
			const progress = ((screenX * screenHeight + screenY) / (screenWidth * screenHeight)) * 100;
			// console.log(`Progress: ${progress.toFixed(2)}%`);
		}
	}

	console.log("✅ Recherche terminée, bouton 'Join Game' non trouvé.");
	return;

}

function mouseClickTo(x, y) {
	robot.moveMouse(x, y);
	robot.mouseClick();
}


module.exports = {
	findJoinGameButton,
	mouseClickTo
};