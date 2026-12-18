import {loadFont as loadJakarta} from '@remotion/google-fonts/PlusJakartaSans';
import {loadFont as loadSerif} from '@remotion/google-fonts/InstrumentSerif';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

// Subset weights so renders do not block on every variant.
loadJakarta('normal', {weights: ['400', '500', '600'], subsets: ['latin']});
loadSerif('italic', {weights: ['400'], subsets: ['latin']});
loadMono('normal', {weights: ['400', '500'], subsets: ['latin']});
