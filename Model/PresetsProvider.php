<?php
declare(strict_types=1);

namespace MageOS\PageBuilderViewports\Model;

use Magento\Framework\App\Config\ScopeConfigInterface;

/**
 * Width presets of the Page Builder stage, from the "Width Presets" setting (one "Label|width" per line).
 */
class PresetsProvider
{
    public const XML_PATH_PRESETS = 'cms/pagebuilder_viewports/presets';
    public const MIN_WIDTH = 240;
    public const MAX_WIDTH = 3840;

    /**
     * Constructor
     *
     * @param ScopeConfigInterface $scopeConfig
     */
    public function __construct(private readonly ScopeConfigInterface $scopeConfig)
    {
    }

    /**
     * The width presets of the configuration
     *
     * Valid presets in the order they are written. A line is ignored when it has no label, when the width is not a
     * whole number between MIN_WIDTH and MAX_WIDTH, or when the same width is already listed.
     *
     * @return array<int, array{label: string, width: int}>
     */
    public function getPresets(): array
    {
        $presets = [];
        $seen = [];
        $lines = preg_split('/\R/', (string) $this->scopeConfig->getValue(self::XML_PATH_PRESETS)) ?: [];
        foreach ($lines as $line) {
            $parts = explode('|', trim($line), 2);
            if (count($parts) !== 2) {
                continue;
            }
            $label = trim(strip_tags($parts[0]));
            $width = trim($parts[1]);
            if ($label === '' || !ctype_digit($width)) {
                continue;
            }
            $width = (int) $width;
            if ($width < self::MIN_WIDTH || $width > self::MAX_WIDTH || isset($seen[$width])) {
                continue;
            }
            $seen[$width] = true;
            $presets[] = ['label' => $label, 'width' => $width];
        }

        return $presets;
    }
}
